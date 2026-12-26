import unittest
from update import apply, check, good_rents, posted

PTS = [["2026-12-01", 1000], ["2026-12-11", 2000]]


def home(i, **k):
    return {"id": str(i), "link": "x", "rooms": 1, "district": "bz", "area": "", "price": 100, "size": 30,
            "dateFound": "2026-12-11", **k}


def scan(**k):
    return {"date": "2026-12-12", "maxId": 2100, "expected": 5000, "read": 5000, "first": "1500", "n": 1,
            "ages": "-", "gone": [], "unknown": [], "prices": {}, **k}


class T(unittest.TestCase):
    def test_posted_interpolates(self):
        self.assertEqual(posted(1500, PTS).isoformat(), "2026-12-06")
        self.assertEqual(posted(2500, PTS).isoformat(), "2026-12-11")

    def test_gone_reasons(self):
        for h, g, want in [(home(1500, renewed="2026-12-10"), ["1500"], "sold"),
                           (home(1500, renewed="2026-11-01"), ["1500"], "expired"),
                           (home(1500, renewed="2026-12-10"), ["1500", "9"], "reposted")]:
            keep, sold, _ = apply(scan(gone=[g]), [h], [], PTS)
            self.assertEqual((keep, sold[0]["reason"], sold[0]["days"]), ([], want, 6))

    def test_missing_but_not_gone_stays(self):
        keep, sold, _ = apply(scan(unknown=["1500"]), [home(1500)], [], PTS)
        self.assertEqual((len(keep), sold), (1, []))

    def test_price_and_renewal(self):
        h = apply(scan(ages="2", prices={"1500": 90}), [home(1500)], [], PTS)[0][0]
        self.assertEqual((h["price"], h["firstPrice"], h["renewed"]), (90, 100, "2026-12-10"))
        # "1 week ago" must not move an exact, earlier date forward
        h = apply(scan(ages="a"), [home(1500, renewed="2026-11-30")], [], PTS)[0][0]
        self.assertEqual(h["renewed"], "2026-11-30")

    def test_bad_scans_refused(self):
        for bad in ({"read": 3000}, {"n": 2}, {"first": "7"}, {"gone": [["1"]] * 21}, {"expected": 0, "read": 0}):
            with self.assertRaises(SystemExit):
                check(scan(**bad), [home(1500)])
        check(scan(), [home(1500)])

    def test_partial_rents_refused(self):
        good = {"expected": 3400, "read": 3390, "base": dict.fromkeys(range(12))}
        self.assertTrue(good_rents(good))
        for bad in (None, {**good, "read": 2000}, {**good, "expected": 0, "read": 0}, {**good, "base": {}}):
            self.assertFalse(good_rents(bad))


if __name__ == "__main__":
    unittest.main()
