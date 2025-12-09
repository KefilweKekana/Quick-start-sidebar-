frappe.pages['sidebar-manager'].on_page_load = function(wrapper) {
	var page = frappe.ui.make_app_page({
		parent: wrapper,
		title: 'Sidebar Manager',
		single_column: true
	});

	new SidebarManager(page);
};

class SidebarManager {
	constructor(page) {
		this.page = page;
		this.parent = $(page.body);
		this.setup_view();
		this.load_workspaces();
	}

	setup_view() {
		this.page.set_primary_action(__('Make Private'), () => {
			this.bulk_action('make_private');
		});

		this.page.add_action_icon('refresh', () => {
			this.load_workspaces();
		});

		this.parent.html(`
			<div class="sidebar-manager">
				<div class="stats-section" style="margin-bottom: 20px;">
					<div class="row">
						<div class="col-md-3">
							<div class="stat-card" style="padding: 15px; background: #e3f2fd; border-radius: 8px; text-align: center;">
								<h3 id="total-workspaces" style="margin: 0; color: #1976d2;">0</h3>
								<p style="margin: 5px 0 0 0; color: #666;">${__('Total Items')}</p>
							</div>
						</div>
						<div class="col-md-3">
							<div class="stat-card" style="padding: 15px; background: #fff3e0; border-radius: 8px; text-align: center;">
								<h3 id="private-workspaces" style="margin: 0; color: #f57c00;">0</h3>
								<p style="margin: 5px 0 0 0; color: #666;">${__('Private')}</p>
							</div>
						</div>
						<div class="col-md-3">
							<div class="stat-card" style="padding: 15px; background: #e8f5e9; border-radius: 8px; text-align: center;">
								<h3 id="public-workspaces" style="margin: 0; color: #388e3c;">0</h3>
								<p style="margin: 5px 0 0 0; color: #666;">${__('Public')}</p>
							</div>
						</div>
						<div class="col-md-3">
							<div class="stat-card" style="padding: 15px; background: #f3e5f5; border-radius: 8px; text-align: center;">
								<h3 id="shared-workspaces" style="margin: 0; color: #7b1fa2;">0</h3>
								<p style="margin: 5px 0 0 0; color: #666;">${__('Shared')}</p>
							</div>
						</div>
					</div>
				</div>

				<div class="workspaces-table-section" style="background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
					<div style="padding: 15px; border-bottom: 1px solid #eee;">
						<div class="row">
							<div class="col-md-6">
								<h4 style="margin: 0;">${__('Sidebar Menu Items')}</h4>
							</div>
							<div class="col-md-6 text-right">
								<button class="btn btn-sm btn-default" id="select-all">
									<i class="fa fa-check-square-o"></i> ${__('Select All')}
								</button>
								<button class="btn btn-sm btn-primary" id="bulk-make-private">
									<i class="fa fa-lock"></i> ${__('Make Private')}
								</button>
								<button class="btn btn-sm btn-success" id="bulk-make-public">
									<i class="fa fa-unlock"></i> ${__('Make Public')}
								</button>
								<button class="btn btn-sm btn-warning" id="bulk-share">
									<i class="fa fa-share-alt"></i> ${__('Share Selected')}
								</button>
							</div>
						</div>
					</div>
					<div id="workspaces-table" style="padding: 15px;">
						<div class="text-center" style="padding: 40px;">
							<i class="fa fa-spinner fa-spin fa-2x text-muted"></i>
							<p class="text-muted" style="margin-top: 10px;">${__('Loading...')}</p>
						</div>
					</div>
				</div>
			</div>
		`);

		this.setup_event_handlers();
	}

	setup_event_handlers() {
		this.parent.find('#select-all').on('click', () => {
			this.parent.find('.workspace-checkbox').prop('checked', true);
		});

		this.parent.find('#bulk-make-private').on('click', () => {
			this.bulk_action('make_private');
		});

		this.parent.find('#bulk-make-public').on('click', () => {
			this.bulk_action('make_public');
		});

		this.parent.find('#bulk-share').on('click', () => {
			this.bulk_share();
		});
	}

	load_workspaces() {
		frappe.call({
			method: 'sidebar_items.api.get_all_workspaces',
			callback: (r) => {
				if (r.message) {
					this.render_workspaces(r.message);
					this.update_stats(r.message);
				}
			}
		});
	}

	render_workspaces(workspaces) {
		if (workspaces.length === 0) {
			this.parent.find('#workspaces-table').html(`
				<div class="text-center" style="padding: 40px;">
					<i class="fa fa-inbox fa-3x text-muted"></i>
					<p class="text-muted" style="margin-top: 10px;">${__('No workspaces found')}</p>
				</div>
			`);
			return;
		}

		let html = `
			<table class="table table-bordered table-hover">
				<thead>
					<tr>
						<th width="40"><input type="checkbox" id="master-checkbox"></th>
						<th>${__('Sidebar Item')}</th>
						<th>${__('Module')}</th>
						<th>${__('Status')}</th>
						<th>${__('Shared With')}</th>
						<th width="180">${__('Actions')}</th>
					</tr>
				</thead>
				<tbody>
		`;

		workspaces.forEach(workspace => {
			let status_badge = workspace.custom_is_private 
				? '<span class="label label-warning">Private</span>' 
				: '<span class="label label-success">Public</span>';
			
			let shared_count = workspace.allowed_users ? workspace.allowed_users.length : 0;
			let shared_text = shared_count > 0 
				? `${shared_count} user(s)` 
				: '<span class="text-muted">None</span>';

			html += `
				<tr data-workspace="${workspace.name}">
					<td><input type="checkbox" class="workspace-checkbox" value="${workspace.name}"></td>
					<td><strong>${workspace.title || workspace.name}</strong></td>
					<td>${workspace.module || ''}</td>
					<td>${status_badge}</td>
					<td>${shared_text}</td>
					<td>
						<button class="btn btn-xs btn-default btn-edit" data-workspace="${workspace.name}">
							<i class="fa fa-pencil"></i>
						</button>
						<button class="btn btn-xs btn-primary btn-share" data-workspace="${workspace.name}">
							<i class="fa fa-share"></i>
						</button>
						<button class="btn btn-xs ${workspace.custom_is_private ? 'btn-success' : 'btn-warning'} btn-toggle" data-workspace="${workspace.name}" data-private="${workspace.custom_is_private}">
							<i class="fa fa-${workspace.custom_is_private ? 'unlock' : 'lock'}"></i>
						</button>
					</td>
				</tr>
			`;
		});

		html += '</tbody></table>';

		this.parent.find('#workspaces-table').html(html);

		// Add event handlers
		this.parent.find('.btn-edit').on('click', (e) => {
			let workspace = $(e.currentTarget).data('workspace');
			frappe.set_route('Form', 'Workspace', workspace);
		});

		this.parent.find('.btn-share').on('click', (e) => {
			let workspace = $(e.currentTarget).data('workspace');
			this.show_share_dialog([workspace]);
		});

		this.parent.find('.btn-toggle').on('click', (e) => {
			let workspace = $(e.currentTarget).data('workspace');
			let is_private = $(e.currentTarget).data('private');
			this.toggle_visibility([workspace], !is_private);
		});

		this.parent.find('#master-checkbox').on('change', (e) => {
			this.parent.find('.workspace-checkbox').prop('checked', $(e.target).prop('checked'));
		});
	}

	update_stats(workspaces) {
		let total = workspaces.length;
		let private_count = workspaces.filter(w => w.custom_is_private).length;
		let public_count = total - private_count;
		let shared_count = workspaces.filter(w => w.allowed_users && w.allowed_users.length > 0).length;

		this.parent.find('#total-workspaces').text(total);
		this.parent.find('#private-workspaces').text(private_count);
		this.parent.find('#public-workspaces').text(public_count);
		this.parent.find('#shared-workspaces').text(shared_count);
	}

	bulk_action(action) {
		let selected = this.get_selected_workspaces();
		
		if (selected.length === 0) {
			frappe.msgprint(__('Please select at least one sidebar item'));
			return;
		}

		if (action === 'make_private') {
			this.toggle_visibility(selected, true);
		} else if (action === 'make_public') {
			this.toggle_visibility(selected, false);
		}
	}

	bulk_share() {
		let selected = this.get_selected_workspaces();
		
		if (selected.length === 0) {
			frappe.msgprint(__('Please select at least one sidebar item'));
			return;
		}

		this.show_share_dialog(selected);
	}

	get_selected_workspaces() {
		let selected = [];
		this.parent.find('.workspace-checkbox:checked').each(function() {
			selected.push($(this).val());
		});
		return selected;
	}

	toggle_visibility(workspaces, make_private) {
		frappe.call({
			method: 'sidebar_items.api.bulk_toggle_visibility',
			args: {
				workspaces: workspaces,
				is_private: make_private
			},
			freeze: true,
			freeze_message: __('Updating...'),
			callback: (r) => {
				if (r.message) {
					frappe.show_alert({
						message: __('Updated {0} sidebar item(s)', [workspaces.length]),
						indicator: 'green'
					});
					this.load_workspaces();
				}
			}
		});
	}

	show_share_dialog(workspaces) {
		let d = new frappe.ui.Dialog({
			title: __('Share Sidebar Items'),
			fields: [
				{
					fieldtype: 'HTML',
					options: `<p>${__('Sharing {0} sidebar item(s)', [workspaces.length])}</p>`
				},
				{
					fieldtype: 'Section Break',
					label: __('Share with Users')
				},
				{
					fieldname: 'users',
					fieldtype: 'Table MultiSelect',
					label: __('Select Users'),
					options: 'User',
					get_query: () => {
						return {
							filters: {
								enabled: 1
							}
						};
					}
				},
				{
					fieldtype: 'Section Break',
					label: __('Or Share with Role')
				},
				{
					fieldname: 'role',
					fieldtype: 'Link',
					label: __('Select Role'),
					options: 'Role'
				}
			],
			primary_action_label: __('Share'),
			primary_action: (values) => {
				if (!values.users && !values.role) {
					frappe.msgprint(__('Please select users or a role'));
					return;
				}

				frappe.call({
					method: 'sidebar_items.api.bulk_share_workspaces',
					args: {
						workspaces: workspaces,
						users: values.users,
						role: values.role
					},
					freeze: true,
					freeze_message: __('Sharing...'),
					callback: (r) => {
						if (r.message) {
							frappe.show_alert({
								message: r.message.message,
								indicator: 'green'
							});
							d.hide();
							this.load_workspaces();
						}
					}
				});
			}
		});

		d.show();
	}
}
