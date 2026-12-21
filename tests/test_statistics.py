def test_statistics_match_known_values(page, tmp_path):
    path = tmp_path / "statistics.csv"
    path.write_text("Time,Known Signal\n0,1\n1,2\n2,3\n")
    page.locator("#file-input").set_input_files(str(path))
    row = page.locator("#stats-body tr").first
    cells = row.locator("td")
    assert cells.nth(1).inner_text() == "1"
    assert cells.nth(2).inner_text() == "3"
    assert cells.nth(3).inner_text() == "2"
    assert cells.nth(4).inner_text().startswith("2.1602")
    assert cells.nth(5).inner_text() == "2"
    assert cells.nth(6).inner_text() == "3"


def test_statistics_recompute_when_signal_is_deselected(page, tmp_path):
    path = tmp_path / "two_signals.csv"
    path.write_text("Time,One,Two\n0,1,10\n1,3,20\n")
    page.locator("#file-input").set_input_files(str(path))
    assert page.locator("#stats-body tr").count() == 2
    page.get_by_label("Two", exact=False).first.uncheck()
    assert page.locator("#stats-body tr").count() == 1
    assert page.locator("#stats-body").inner_text().find("One") >= 0
