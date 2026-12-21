def test_theme_switching_and_persistence_after_refresh(page):
    assert page.locator("html").get_attribute("data-theme") == "dark"
    page.get_by_role("button", name="Switch to light theme").click()
    assert page.locator("html").get_attribute("data-theme") == "light"
    page.reload()
    assert page.locator("html").get_attribute("data-theme") == "light"
    page.get_by_role("button", name="Switch to dark theme").click()
    assert page.locator("html").get_attribute("data-theme") == "dark"
