import frappe
from frappe import _
import frappe.desk.desktop as desktop

@frappe.whitelist()
def get_workspace_sidebar_items():
    """
    Override default workspace sidebar to filter based on user permissions.
    Returns only workspaces that the user is allowed to see.
    """
    # Get all workspaces using the original method
    all_workspaces = desktop.get_workspace_sidebar_items.__wrapped__()
    
    user = frappe.session.user
    
    # Administrator sees everything
    if user == "Administrator":
        return all_workspaces
    
    # Filter workspaces based on visibility
    filtered_workspaces = {
        "pages": [],
        "public": []
    }
    
    # Process each category
    for category in ["pages", "public"]:
        if category in all_workspaces:
            for workspace in all_workspaces[category]:
                if can_user_see_workspace(workspace.get("name"), user):
                    filtered_workspaces[category].append(workspace)
    
    return filtered_workspaces


def can_user_see_workspace(workspace_name, user=None):
    """
    Check if a user can see a specific workspace.
    
    Args:
        workspace_name: Name of the workspace
        user: User email (defaults to current user)
        
    Returns:
        Boolean indicating if user can see workspace
    """
    if not user:
        user = frappe.session.user
    
    if user == "Administrator":
        return True
    
    # Get workspace document
    try:
        workspace = frappe.get_cached_doc("Workspace", workspace_name)
    except:
        return True  # If workspace not found, show it (default behavior)
    
    # Check if workspace is private
    is_private = workspace.get("custom_is_private")
    
    if not is_private:
        return True  # Public workspace - everyone can see
    
    # Check if user is in allowed users list
    allowed_users = workspace.get("custom_allowed_users", [])
    allowed_user_emails = [d.user for d in allowed_users]
    
    return user in allowed_user_emails


@frappe.whitelist()
def clear_workspace_cache(doc=None, method=None):
    """Clear workspace cache when workspace is updated."""
    frappe.cache().delete_value("workspace_sidebar_items")


@frappe.whitelist()
def get_all_workspaces():
    """Get all workspaces with visibility info for management interface."""
    workspaces = frappe.get_all(
        "Workspace",
        fields=["name", "title", "icon", "module", "custom_is_private", "public"],
        order_by="title"
    )
    
    # Get allowed users for each workspace
    for workspace in workspaces:
        workspace['allowed_users'] = frappe.db.sql("""
            SELECT user 
            FROM `tabWorkspace Allowed User` 
            WHERE parent = %s
        """, workspace.name, as_dict=True)
    
    return workspaces


@frappe.whitelist()
def bulk_toggle_visibility(workspaces, is_private):
    """
    Toggle visibility for multiple workspaces.
    
    Args:
        workspaces: List of workspace names
        is_private: Boolean - whether to make workspaces private
    """
    if isinstance(workspaces, str):
        import json
        workspaces = json.loads(workspaces)
    
    if isinstance(is_private, str):
        is_private = is_private.lower() in ['true', '1', 'yes']
    
    updated = 0
    
    for workspace_name in workspaces:
        try:
            workspace = frappe.get_doc("Workspace", workspace_name)
            
            workspace.custom_is_private = 1 if is_private else 0
            
            # If making public, clear allowed users
            if not is_private:
                workspace.custom_allowed_users = []
            
            workspace.save(ignore_permissions=True)
            updated += 1
            
        except Exception as e:
            frappe.log_error(f"Error updating workspace {workspace_name}: {str(e)}")
            continue
    
    frappe.db.commit()
    clear_workspace_cache()
    
    return {
        "success": True,
        "updated": updated,
        "message": _("Updated {0} workspace(s)").format(updated)
    }


@frappe.whitelist()
def bulk_share_workspaces(workspaces, users=None, role=None):
    """
    Share multiple workspaces with users or role.
    
    Args:
        workspaces: List of workspace names
        users: List of user emails
        role: Role name
    """
    if isinstance(workspaces, str):
        import json
        workspaces = json.loads(workspaces)
    
    if isinstance(users, str):
        import json
        users = json.loads(users) if users else []
    
    # Get users from role if provided
    role_users = []
    if role:
        role_users = frappe.db.sql_list("""
            SELECT DISTINCT parent 
            FROM `tabHas Role` 
            WHERE role = %s 
            AND parenttype = 'User'
            AND parent NOT IN ('Administrator', 'Guest')
        """, role)
    
    # Combine users
    all_users = set(users or [])
    all_users.update(role_users)
    
    if not all_users:
        frappe.throw(_("Please select users or a role"))
    
    updated = 0
    users_added = 0
    
    for workspace_name in workspaces:
        try:
            workspace = frappe.get_doc("Workspace", workspace_name)
            
            # Make workspace private if not already
            if not workspace.custom_is_private:
                workspace.custom_is_private = 1
            
            # Get existing users
            existing_users = [d.user for d in workspace.custom_allowed_users]
            
            # Add new users
            for user in all_users:
                if user not in existing_users:
                    workspace.append("custom_allowed_users", {
                        "user": user
                    })
                    users_added += 1
            
            workspace.save(ignore_permissions=True)
            updated += 1
            
        except Exception as e:
            frappe.log_error(f"Error sharing workspace {workspace_name}: {str(e)}")
            continue
    
    frappe.db.commit()
    clear_workspace_cache()
    
    message = _("Shared {0} workspace(s) with {1} user(s)").format(updated, len(all_users))
    if users_added > 0:
        message += _(" ({0} new access grants)").format(users_added)
    
    return {
        "success": True,
        "updated": updated,
        "users_added": users_added,
        "message": message
    }


@frappe.whitelist()
def share_workspace_with_role(workspace, role):
    """
    Share a workspace with all users having a specific role.
    
    Args:
        workspace: Workspace name
        role: Role name
    """
    users = frappe.db.sql_list("""
        SELECT DISTINCT parent 
        FROM `tabHas Role` 
        WHERE role = %s 
        AND parenttype = 'User'
        AND parent NOT IN ('Administrator', 'Guest')
    """, role)
    
    workspace_doc = frappe.get_doc("Workspace", workspace)
    
    # Make private if not already
    if not workspace_doc.custom_is_private:
        workspace_doc.custom_is_private = 1
    
    # Add users to allowed list if not already present
    existing_users = [d.user for d in workspace_doc.custom_allowed_users]
    
    added = 0
    for user in users:
        if user not in existing_users:
            workspace_doc.append("custom_allowed_users", {
                "user": user
            })
            added += 1
    
    workspace_doc.save(ignore_permissions=True)
    clear_workspace_cache()
    
    return {
        "message": f"Workspace shared with {len(users)} users having role '{role}'",
        "users_added": added
    }


@frappe.whitelist()
def remove_user_access(workspace, user):
    """
    Remove a user's access to a workspace.
    
    Args:
        workspace: Workspace name
        user: User email
    """
    workspace_doc = frappe.get_doc("Workspace", workspace)
    
    # Find and remove the user
    for i, d in enumerate(workspace_doc.custom_allowed_users):
        if d.user == user:
            workspace_doc.remove(d)
            break
    
    workspace_doc.save(ignore_permissions=True)
    clear_workspace_cache()
    
    return {"message": f"Access removed for {user}"}


@frappe.whitelist()
def get_visibility_stats():
    """Get statistics about workspace visibility."""
    stats = {}
    
    # Total workspaces
    stats['total'] = frappe.db.count('Workspace')
    
    # Private workspaces
    stats['private'] = frappe.db.sql("""
        SELECT COUNT(*) 
        FROM `tabWorkspace` 
        WHERE custom_is_private = 1
    """)[0][0] or 0
    
    # Public workspaces
    stats['public'] = stats['total'] - stats['private']
    
    # Shared workspaces (private workspaces with allowed users)
    stats['shared'] = frappe.db.sql("""
        SELECT COUNT(DISTINCT parent) 
        FROM `tabWorkspace Allowed User`
    """)[0][0] or 0
    
    return stats
