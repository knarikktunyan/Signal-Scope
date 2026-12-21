def test_sample_data_renders_interactive_plot(page):
    page.get_by_role("button", name="Load sample data").first.click()
    page.wait_for_function("document.querySelector('#graph').data && document.querySelector('#graph').data.length === 5")
    assert page.locator("#graph .main-svg").count() > 0
    assert page.locator("#export-button").is_enabled()


def test_signal_visibility_updates_graph_and_statistics(page, tmp_path):
    path = tmp_path / "visibility.csv"
    path.write_text("Time,Visible,Hidden\n0,1,4\n1,2,5\n")
    page.locator("#file-input").set_input_files(str(path))
    page.wait_for_function("document.querySelector('#graph').data && document.querySelector('#graph').data.length === 2")
    page.get_by_label("Hidden", exact=False).first.uncheck()
    page.wait_for_function("document.querySelector('#graph').data && document.querySelector('#graph').data.length === 1")
    assert page.locator("#stats-body tr").count() == 1


def test_comparison_mode_can_switch_to_separate(page):
    page.get_by_role("button", name="Load sample data").first.click()
    page.locator("#view-mode").select_option("separate")
    page.wait_for_function("document.querySelector('#graph .main-svg') !== null")
    assert page.locator("#graph").is_visible()
    page.locator("#view-mode").select_option("together")
    assert page.locator("#view-mode").input_value() == "together"


def test_graph_can_be_exported_as_png(page):
    page.get_by_role("button", name="Load sample data").first.click()
    with page.expect_download() as download_info:
        page.get_by_role("button", name="Export PNG").click()
    assert download_info.value.suggested_filename.endswith(".png")
