import unittest

from tools.sponsors import END, START, render


PUBLIC = {"login": "octocat", "name": "The Octocat", "url": "https://github.com/octocat"}


class ProfileRenderTest(unittest.TestCase):
    def test_no_sponsors_invites_the_first(self):
        block = render("profile", 0, [])
        self.assertTrue(block.startswith(START) and block.endswith(END))
        self.assertIn("Be the first to", block)
        self.assertIn("One-time sponsorships are welcome too.", block)

    def test_single_private_sponsor_reads_as_sentences(self):
        block = render("profile", 1, [])
        self.assertIn("Backed by <a", block)
        self.assertIn('alt="private sponsor"', block)
        self.assertIn("<strong>1</strong> sponsor so far, one-time sponsorships included. Be the next.", block)
        self.assertNotIn("octocat", block)

    def test_several_sponsors_use_plural_and_show_public_avatars(self):
        block = render("profile", 3, [PUBLIC])
        self.assertIn("<strong>3</strong> sponsors so far,", block)
        self.assertIn("https://github.com/octocat.png", block)
        self.assertEqual(block.count('alt="private sponsor"'), 2)

    def test_profile_line_has_no_middle_dot_parentheses_or_em_dash(self):
        for total, shown in ((0, []), (1, []), (3, [PUBLIC])):
            text = render("profile", total, shown).replace('title="비공개 후원자 / private sponsor"', "")
            for mark in ("·", "(", ")", "—"):
                self.assertNotIn(mark, text)


if __name__ == "__main__":
    unittest.main()
