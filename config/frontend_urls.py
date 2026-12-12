from django.urls import path
from django.views.generic import TemplateView


def preview(template, title, description, area="public", active="", links=()):
    """Render a frontend preview only; not authentication or authorization."""
    return TemplateView.as_view(
        template_name=template,
        extra_context={
            "page_title": title,
            "page_description": description,
            "layout_area": area,
            "active_nav": active,
            "preview_links": links,
        },
    )


def link(label, name, pk=None):
    return {"label": label, "name": name, "pk": pk}


urlpatterns = [
    path("", preview("home.html", "Home", "A workspace for scientific reading and research.", active="home"), name="home"),
    path("register/", preview("accounts/register.html", "Create account", "Registration will be implemented in Step 5.", active="register", links=[link("Sign in", "login")]), name="register"),
    path("login/", preview("accounts/login.html", "Sign in", "The demo sign-in form will be implemented in Step 5.", active="login", links=[link("Create account", "register")]), name="login"),
    path("dashboard/", preview("dashboard/dashboard.html", "Dashboard", "Your personal reading overview.", "researcher", "dashboard", [link("Browse articles", "article_list"), link("My library", "my_library")]), name="dashboard"),
    path("articles/", preview("articles/article_list.html", "Articles", "Search and filter public article metadata.", "researcher", "articles", [link("Add article", "article_add"), link("Preview article details", "article_detail", 1)]), name="article_list"),
    path("articles/add/", preview("articles/article_form.html", "Add article", "Upload PDF or enter article information manually.", "researcher", "articles", [link("Back to articles", "article_list")]), name="article_add"),
    path("articles/<int:article_id>/edit/", preview("articles/article_form.html", "Edit article", "Edit metadata when permitted.", "researcher", "articles", [link("Back to articles", "article_list")]), name="article_edit"),
    path("articles/<int:article_id>/", preview("articles/article_detail.html", "Article details", "Public bibliographic information only.", "researcher", "articles", [link("Back to articles", "article_list")]), name="article_detail"),
    path("library/", preview("library/my_library.html", "My library", "Manage your personal reading list and progress.", "researcher", "library", [link("Browse articles", "article_list"), link("Preview library entry", "library_detail", 1)]), name="my_library"),
    path("library/<int:entry_id>/", preview("articles/article_detail.html", "Library article", "Personal PDF, summary, notes, comments and sharing will appear here.", "researcher", "library", [link("Back to library", "my_library"), link("Preview article edit", "article_edit", 1)]), name="library_detail"),
    path("sharing/", preview("sharing/shared_articles.html", "Shared articles", "Manage received and sent article shares.", "researcher", "sharing", [link("Preview received share", "share_detail", 1)]), name="shared_articles"),
    path("sharing/<int:share_id>/", preview("articles/article_detail.html", "Shared article", "Only permitted shared content will be shown after access rules are implemented.", "researcher", "sharing", [link("Back to shared articles", "shared_articles")]), name="share_detail"),
    path("management/", preview("administration/admin_panel.html", "Management overview", "Administrative workspace.", "admin", "overview", [link("Manage users", "manage_users"), link("Categories", "manage_categories"), link("Reports", "manage_reports")]), name="management"),
    path("management/users/", preview("administration/admin_panel.html", "Manage users", "View and activate or deactivate accounts.", "admin", "users"), name="manage_users"),
    path("management/categories/", preview("administration/admin_panel.html", "Manage categories", "Maintain the article categories.", "admin", "categories"), name="manage_categories"),
    path("management/reports/", preview("administration/admin_panel.html", "Reports", "Reports R-01 to R-04 will be calculated from mock records.", "admin", "reports"), name="manage_reports"),
    path("management/articles/", preview("articles/article_list.html", "Manage article metadata", "Administrative access to public article metadata.", "admin", "articles", [link("Preview article edit", "manage_article_edit", 1)]), name="manage_articles"),
    path("management/articles/<int:article_id>/edit/", preview("articles/article_form.html", "Edit article metadata", "Administrative metadata editing will be implemented later.", "admin", "articles", [link("Back to article management", "manage_articles")]), name="manage_article_edit"),
]
