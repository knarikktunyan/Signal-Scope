from pathlib import Path


def test_valid_csv_upload_displays_signals_and_statistics(page, tmp_path):
    csv_path = tmp_path / "known.csv"
    csv_path.write_text("Time,Voltage\n0,1\n1,3\n2,5\n")
    page.locator("#file-input").set_input_files(str(csv_path))
    assert page.get_by_text("known.csv").count() == 1
    assert page.get_by_text("Voltage", exact=True).count() >= 1
    assert page.locator("#stats-body tr").count() == 1
    assert page.locator("#stats-body").inner_text().find("3") >= 0


def test_multiple_csv_files_can_be_uploaded(page, tmp_path):
    paths = []
    for name, header in [("first.csv", "Alpha"), ("second.csv", "Beta")]:
        path = tmp_path / name
        path.write_text(f"Time,{header}\n0,1\n1,2\n")
        paths.append(str(path))
    page.locator("#file-input").set_input_files(paths)
    assert page.get_by_text("first.csv").count() == 1
    assert page.get_by_text("second.csv").count() == 1
    assert page.locator("#signal-count").inner_text() == "2"


def test_non_csv_file_is_rejected(page, tmp_path):
    path = tmp_path / "notes.txt"
    path.write_text("not a csv")
    page.locator("#file-input").set_input_files(str(path))
    assert page.locator(".toast-error").inner_text().find("choose a CSV") >= 0
    assert page.locator("#file-count").inner_text() == "0 files"


def test_empty_csv_is_rejected_without_crashing(page, tmp_path):
    path = tmp_path / "empty.csv"
    path.write_text("")
    page.locator("#file-input").set_input_files(str(path))
    assert page.locator(".toast-error").inner_text().find("empty") >= 0
    assert page.locator("#graph-empty").is_visible()


def test_sample_data_loads_and_files_can_be_removed_and_cleared(page):
    page.get_by_role("button", name="Load sample data").first.click()
    assert page.locator("#file-count").inner_text() == "4 files"
    assert page.locator("#signal-count").inner_text() == "5"
    page.get_by_role("button", name="Remove sine_wave.csv").click()
    assert page.locator("#file-count").inner_text() == "3 files"
    page.get_by_role("button", name="Clear all data").click()
    assert page.locator("#file-count").inner_text() == "0 files"
    assert page.locator("#stats-body .stats-empty").count() == 1
