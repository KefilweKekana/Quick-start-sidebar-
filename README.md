# Sidebar Items

Control which sidebar menu items (like Stock, Buying, Selling, CRM, etc.) are visible to each user in ERPNext.

## 🎯 What This Does

You know those sidebar menu items in ERPNext? **Stock**, **Buying**, **Selling**, **CRM**, etc.?

This app lets you:
- ✅ **Hide** specific sidebar items from users
- ✅ **Share** hidden items with specific users you choose
- ✅ **Share** with entire roles (bulk sharing)
- ✅ **Full control** over who sees what in the sidebar
- ✅ Works with System Manager permissions

## 🚀 Features

### Centralized Manager Dashboard
- 📊 See all sidebar items and their visibility status
- ⚡ Bulk make items private or public
- 👥 Bulk share with users or roles
- 📈 Real-time statistics

### Individual Workspace Control
- 🔒 Make any sidebar item private
- 👤 Add specific users who can see it
- 🎯 Share with entire roles
- 📢 Visual indicators

## 📦 Installation

```bash
# 1. Copy to apps directory
cp -r sidebar_items ~/frappe-bench/apps/

# 2. Install on your site
cd ~/frappe-bench
bench --site your-site install-app sidebar_items
bench --site your-site clear-cache
bench restart
```

## 🎨 Usage

### Option 1: Centralized Manager (Recommended for Bulk)

1. Search for **"Sidebar Manager"** or go to `/app/sidebar-manager`
2. You'll see all sidebar menu items with their status
3. Select multiple items
4. Click **"Share Selected"** → Choose users or roles
5. Done! Those users now see those sidebar items

**Perfect for:**
- Setting up new users
- Hiding entire sections (like Manufacturing, CRM)
- Bulk sharing with departments

### Option 2: Individual Workspace Forms

1. Go to **Desk → Workspace → [Any Workspace]**
2. Find **"Sidebar Visibility Settings"** section
3. Check **"Is Private Sidebar Item"**
4. Add users in the **"Allowed Users"** table
5. Or click **"Share with Role"** button

**Perfect for:**
- Quick single-item changes
- Fine-tuning access

## 🎯 Use Cases

### Example 1: Hide Stock from Sales Team
```
Problem: Sales team doesn't need Stock menu
Solution:
1. Open Sidebar Manager
2. Select "Stock" workspace
3. Make Private
4. Share only with Warehouse team
```

### Example 2: CRM Only for Sales
```
Problem: Want only sales to see CRM
Solution:
1. Select "CRM" workspace
2. Make Private
3. Share with Role: "Sales User"
```

### Example 3: Hide Buying from Everyone Except Purchasing
```
1. Select "Buying" workspace
2. Make Private
3. Share with: purchasing@company.com, buyer@company.com
```

## 📊 How It Works

When a user logs in, ERPNext shows them a sidebar with menu items like:
- Home
- Stock
- Buying
- Selling
- CRM
- etc.

**Without this app:** Everyone sees everything (controlled only by role permissions inside each module)

**With this app:** You control which menu items even appear in the sidebar for each user

### The Flow:
1. You mark a workspace (sidebar item) as "Private"
2. You add specific users who can see it
3. When users log in, they only see sidebar items they're allowed to see
4. Administrator always sees everything

## 🔧 Technical Details

### Custom Fields Added
The app adds these fields to the **Workspace** doctype:
- `custom_is_private` (Check) - Whether the sidebar item is private
- `custom_allowed_users` (Table) - List of users who can see it

### API Override
Overrides `frappe.desk.desktop.get_workspace_sidebar_items` to filter workspaces based on user permissions.

### Caching
Workspace visibility is cached for performance. Cache automatically clears when workspaces are updated.

## 🎁 What You Get

### Centralized Manager Interface
- Statistics dashboard (Total, Private, Public, Shared)
- Bulk selection and actions
- Filter and search (coming soon)
- Quick toggle buttons

### Individual Workspace Forms
- Visibility section with checkbox
- Allowed Users table
- "Share with Role" button
- "View Access" button
- Visual indicators

### Smart Filtering
Works everywhere:
- Sidebar menu
- Workspace switcher
- Search results

## 🚨 Important Notes

1. **Administrator** always sees all sidebar items
2. Making a sidebar item public **clears** all allowed users
3. Users need appropriate role permissions to access content **inside** workspaces
4. This only controls sidebar visibility, not data access
5. Changes are immediate after page refresh

## 🔐 Security

- Only System Managers can access Sidebar Manager
- Workspace editing follows standard ERPNext permissions
- Visibility filtering happens server-side (secure)
- No client-side bypasses possible

## 🐛 Troubleshooting

### Sidebar items not hiding?
```bash
# Clear cache
bench --site your-site clear-cache
bench restart

# User needs to refresh browser
```

### Can't see Sidebar Manager?
- Make sure you're a System Manager
- Search for "Sidebar Manager" in ERPNext
- Or go directly to `/app/sidebar-manager`

### Changes not appearing?
- Users must refresh their browser
- Cache may need clearing
- Check if user is Administrator (they see everything)

## 📚 Documentation

- README.md (this file) - Complete guide
- QUICK_START.md - 5-minute setup guide
- Code comments - Inline documentation

## 💡 Pro Tips

1. **Start with roles** - Share with roles first, then add individual users
2. **Use Manager for bulk** - Much faster than individual forms
3. **Document your setup** - Keep track of who should see what
4. **Regular audits** - Review visibility settings quarterly
5. **Train users** - Show them what sidebars they should see

## 🎉 Example Workflows

### New Employee Onboarding
1. Open Sidebar Manager
2. Select relevant workspaces for their role
3. Share with their email
4. They log in and see only what they need!

### Department Reorganization
1. Filter by module
2. Bulk select all related workspaces
3. Share with new role
4. Remove old users

### Temporary Project Access
1. Make project workspaces private
2. Share with project team members
3. Remove access when project ends

## License

MIT

## Support

For issues or questions:
- Check README.md
- Check code comments
- Contact: your-email@example.com

---

**Control your ERPNext sidebar like never before!** 🎯
