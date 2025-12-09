from . import __version__ as app_version

app_name = "sidebar_items"
app_title = "Sidebar Items"
app_publisher = "Your Company"
app_description = "Control which sidebar menu items are visible to each user"
app_email = "your-email@example.com"
app_license = "MIT"

# Override workspace sidebar
override_whitelisted_methods = {
    "frappe.desk.desktop.get_workspace_sidebar_items": "sidebar_items.api.get_workspace_sidebar_items"
}

# Add custom JS to Workspace form
doctype_js = {
    "Workspace": "public/js/workspace.js"
}

# Document Events
doc_events = {
    "Workspace": {
        "on_update": "sidebar_items.api.clear_workspace_cache"
    }
}

# Add page to desk
desk_pages = ["sidebar-manager"]

after_install = "sidebar_items.install.after_install"
