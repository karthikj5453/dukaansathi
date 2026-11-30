import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

from app import main


class DukaanSaathiFlowTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        main.DB_PATH = Path(self.temp_dir.name) / "test-dukaan.db"
        main.init_db()
        self.client = TestClient(main.app)

    def tearDown(self):
        self.client.close()
        self.temp_dir.cleanup()

    def test_hinglish_voice_command_is_interpreted(self):
        response = self.client.post("/api/interpret", json={"text": "Aaj 5 packet Maggi aaye"})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["ok"])
        self.assertEqual(response.json()["product_name"], "Maggi Noodles")
        self.assertEqual(response.json()["movement_type"], "in")
        self.assertEqual(response.json()["quantity"], 5)

    def test_devanagari_voice_command_is_interpreted(self):
        response = self.client.post("/api/interpret", json={"text": "आज पाँच पैकेट मैगी आए"})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["ok"])
        self.assertEqual(response.json()["quantity"], 5)

    def test_confirmed_movement_updates_stock(self):
        parsed = self.client.post("/api/interpret", json={"text": "Chawal ke 5 kilo bik gaye"}).json()
        response = self.client.post("/api/movements", json={
            "product_id": parsed["product_id"],
            "quantity": parsed["quantity"],
            "movement_type": parsed["movement_type"],
            "note": parsed["source_text"],
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["before"], 35)
        self.assertEqual(response.json()["after"], 30)

    def test_stock_cannot_become_negative(self):
        parsed = self.client.post("/api/interpret", json={"text": "1000 kilo chawal bik gaye"}).json()
        response = self.client.post("/api/movements", json={
            "product_id": parsed["product_id"],
            "quantity": parsed["quantity"],
            "movement_type": parsed["movement_type"],
            "note": parsed["source_text"],
        })
        self.assertEqual(response.status_code, 400)

    def test_recommendation_stays_within_budget(self):
        plan = self.client.post("/api/recommendation", json={"budget": 2500}).json()
        self.assertLessEqual(plan["total"], plan["budget"])
        self.assertGreaterEqual(plan["remaining"], 0)

    def test_approval_records_order_without_receiving_stock(self):
        plan = self.client.post("/api/recommendation", json={"budget": 10000}).json()
        product_id = plan["items"][0]["product_id"]
        before = next(p["stock"] for p in self.client.get("/api/dashboard").json()["products"] if p["id"] == product_id)
        response = self.client.post("/api/orders/approve", json={"budget": plan["budget"], "items": plan["items"]})
        self.assertEqual(response.status_code, 200)
        after = next(p["stock"] for p in self.client.get("/api/dashboard").json()["products"] if p["id"] == product_id)
        self.assertEqual(before, after)


if __name__ == "__main__":
    unittest.main()
