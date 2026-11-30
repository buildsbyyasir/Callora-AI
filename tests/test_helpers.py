import unittest

from app.main import clean_filename, extract_text, make_chunks


class CalloraHelperTests(unittest.TestCase):
    def test_filename_is_sanitized(self):
        self.assertEqual(clean_filename("../../policy?.txt"), "policy_.txt")

    def test_text_file_is_extracted(self):
        self.assertIn("14 days", extract_text("policy.txt", b"Refunds within 14 days."))

    def test_other_file_types_are_rejected(self):
        with self.assertRaises(ValueError):
            extract_text("notes.docx", b"not supported")

    def test_chunks_keep_source_names(self):
        output = make_chunks([{"filename": "policy.txt", "text": "Refund policy. " * 300}])
        self.assertTrue(output)
        self.assertTrue(all(item["source"] == "policy.txt" for item in output))


if __name__ == "__main__":
    unittest.main()
