"""Backend API tests for Property Being."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://rent-portal-15.preview.emergentagent.com").rstrip("/")
ADMIN_EMAIL = "admin@propertybeing.com"
ADMIN_PASSWORD = "PropertyBeing@2026"


@pytest.fixture(scope="session")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def auth_session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    r = s.post(f"{BASE_URL}/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    if r.status_code != 200:
        pytest.skip(f"admin login failed: {r.status_code} {r.text}")
    return s


# ---------- Properties ----------
class TestProperties:
    def test_list_all(self, api):
        r = api.get(f"{BASE_URL}/api/properties")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list) and len(data) >= 6
        for p in data:
            assert "id" in p and "title" in p and "purpose" in p and "type" in p

    def test_filter_rent(self, api):
        r = api.get(f"{BASE_URL}/api/properties", params={"purpose": "Rent"})
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 1
        assert all(p["purpose"] == "Rent" for p in data)

    def test_filter_sale(self, api):
        r = api.get(f"{BASE_URL}/api/properties", params={"purpose": "Sale"})
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 1
        assert all(p["purpose"] == "Sale" for p in data)

    def test_get_single(self, api):
        r = api.get(f"{BASE_URL}/api/properties")
        pid = r.json()[0]["id"]
        r2 = api.get(f"{BASE_URL}/api/properties/{pid}")
        assert r2.status_code == 200
        assert r2.json()["id"] == pid


# ---------- Public Lead creation ----------
class TestLeads:
    def test_create_contact_lead(self, api):
        payload = {"lead_type": "contact", "name": "TEST_Contact User", "phone": "9999999999",
                   "email": "test_contact@example.com", "message": "Test contact enquiry"}
        r = api.post(f"{BASE_URL}/api/leads", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["lead_type"] == "contact"
        assert data["name"] == payload["name"]
        assert data["status"] == "new"
        assert "id" in data

    def test_create_listing_lead(self, api):
        payload = {"lead_type": "listing", "name": "TEST_Owner", "phone": "8888888888",
                   "property_type": "Residential", "property_address": "Vijay Nagar",
                   "purpose": "Rent", "message": "List my flat"}
        r = api.post(f"{BASE_URL}/api/leads", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["lead_type"] == "listing"
        assert data["purpose"] == "Rent"
        assert data["property_type"] == "Residential"
        assert "id" in data


# ---------- Auth ----------
class TestAuth:
    def test_login_success(self):
        s = requests.Session()
        r = s.post(f"{BASE_URL}/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        # cookies set
        assert "access_token" in s.cookies or any(c.name == "access_token" for c in s.cookies)
        data = r.json()
        assert data["email"] == ADMIN_EMAIL

    def test_login_invalid(self, api):
        r = api.post(f"{BASE_URL}/api/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_me_unauthenticated(self):
        r = requests.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 401

    def test_me_authenticated(self, auth_session):
        r = auth_session.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN_EMAIL


# ---------- Admin endpoints ----------
class TestAdmin:
    def test_admin_leads_unauth(self):
        r = requests.get(f"{BASE_URL}/api/admin/leads")
        assert r.status_code == 401

    def test_admin_stats(self, auth_session):
        r = auth_session.get(f"{BASE_URL}/api/admin/stats")
        assert r.status_code == 200
        data = r.json()
        for key in ("total", "contact", "listing", "new"):
            assert key in data
            assert isinstance(data[key], int)

    def test_admin_list_leads(self, auth_session):
        r = auth_session.get(f"{BASE_URL}/api/admin/leads")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_admin_filter_leads_by_type(self, auth_session):
        r = auth_session.get(f"{BASE_URL}/api/admin/leads", params={"lead_type": "contact"})
        assert r.status_code == 200
        data = r.json()
        assert all(l["lead_type"] == "contact" for l in data)

    def test_admin_update_and_delete_lead(self, api, auth_session):
        # create a lead
        create = api.post(f"{BASE_URL}/api/leads", json={
            "lead_type": "contact", "name": "TEST_CRUD", "phone": "7777777777",
            "email": "crud@t.com", "message": "crud"})
        assert create.status_code == 200
        lid = create.json()["id"]

        # update status
        r = auth_session.patch(f"{BASE_URL}/api/admin/leads/{lid}", json={"status": "contacted"})
        assert r.status_code == 200

        # verify persisted
        r2 = auth_session.get(f"{BASE_URL}/api/admin/leads")
        found = next((l for l in r2.json() if l["id"] == lid), None)
        assert found is not None and found["status"] == "contacted"

        # invalid status
        r3 = auth_session.patch(f"{BASE_URL}/api/admin/leads/{lid}", json={"status": "bogus"})
        assert r3.status_code == 400

        # delete
        r4 = auth_session.delete(f"{BASE_URL}/api/admin/leads/{lid}")
        assert r4.status_code == 200

        # not found
        r5 = auth_session.delete(f"{BASE_URL}/api/admin/leads/{lid}")
        assert r5.status_code == 404

    def test_logout(self, auth_session):
        # Use a dedicated session so we don't kill other tests
        s = requests.Session()
        s.post(f"{BASE_URL}/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        r = s.post(f"{BASE_URL}/api/auth/logout")
        assert r.status_code == 200
