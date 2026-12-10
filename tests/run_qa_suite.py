#!/usr/bin/env python3
"""
PajouheshNegar (Phase 2) — Reproducible Automated QA, Security, A11y & E2E Test Suite
Runs:
  1. Static & 11-table JSON Schema / ERD / FK / Enum contract verification
  2. Live 19-page x 6 viewport/theme matrix (114 renders in Headless Chromium)
     - 1440px Dark/Light, 768px Dark/Light, 360px Dark/Light
     - Checks JS console errors, horizontal overflow, undefined/NaN leaks,
       skip link + #main-content, and live unlabeled form controls
  3. 20 E2E Functional, Business Rules (BR-01..26), RBAC (SC-01..11), Reports (R-01..04),
     State Corruption Recovery, Demo Auth No-Plaintext, Modal Focus Trap & XSS tests.

Usage:
  python3 tests/run_qa_suite.py
"""
import glob
import json
import os
import re
import sys
import time
from datetime import datetime, timezone
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_URL = "file://" + ROOT

PAGES = [
    ("index.html", "guest"),
    ("auth/login.html", "guest"),
    ("auth/register.html", "guest"),
    ("dashboard.html", "1"),
    ("articles/index.html", "1"),
    ("articles/create.html", "1"),
    ("articles/edit.html?id=1", "1"),
    ("articles/detail.html?id=1", "1"),
    ("articles/shares.html?id=1", "1"),
    ("reading-list.html", "1"),
    ("shared-with-me.html", "2"),
    ("my-records.html", "3"),
    ("profile.html", "1"),
    ("admin-panel/users.html", "6"),
    ("admin-panel/categories.html", "6"),
    ("admin-panel/comments.html", "6"),
    ("admin-panel/reports.html", "6"),
    ("403.html", "1"),
    ("404.html", "1"),
]

VIEWPORT_MATRIX = [
    ("desktop_1440_dark", 1440, 900, False, "dark"),
    ("desktop_1440_light", 1440, 900, False, "light"),
    ("tablet_768_dark", 768, 1024, False, "dark"),
    ("tablet_768_light", 768, 1024, False, "light"),
    ("mobile_360_dark", 360, 800, True, "dark"),
    ("mobile_360_light", 360, 800, True, "light"),
]

TABLES_REQUIRED = {
    "users": ["id", "username", "email", "password", "display_name", "role", "is_active", "date_joined"],
    "categories": ["id", "name", "is_active", "created_at"],
    "articles": ["id", "owner_id", "title", "authors", "publication_year", "created_at"],
    "reading_records": ["id", "user_id", "article_id", "status", "added_at"],
    "article_shares": ["id", "article_id", "recipient_id", "permission_level", "is_active", "shared_at"],
    "summaries": ["id", "author_id", "article_id", "content", "is_shared_with_recipients", "updated_at"],
    "summary_attachments": ["id", "summary_id", "file_path", "original_filename", "mime_type", "file_size", "uploaded_at"],
    "personal_notes": ["id", "author_id", "article_id", "content", "created_at", "updated_at"],
    "comments": ["id", "author_id", "article_id", "content", "is_edited", "created_at"],
    "review_ratings": ["id", "author_id", "article_id", "novelty", "methodology", "clarity", "relevance", "updated_at"],
    "orphaned_file_queue": ["id", "file_path", "reason", "status", "retry_count", "max_retries", "created_at"],
}


def run_json_and_static_checks():
    issues = []
    data = {}
    for table, req_fields in TABLES_REQUIRED.items():
        path = os.path.join(ROOT, "data", f"{table}.json")
        if not os.path.isfile(path):
            issues.append(f"Missing data/{table}.json")
            continue
        with open(path, encoding="utf-8") as f:
            rows = json.load(f)
        if not isinstance(rows, list) or len(rows) == 0:
            issues.append(f"Table {table} is empty or not an array")
            continue
        data[table] = rows
        seen_ids = set()
        for r in rows:
            rid = r.get("id")
            if rid in seen_ids:
                issues.append(f"Duplicate id {rid} in {table}")
            seen_ids.add(rid)
            for rf in req_fields:
                if rf not in r:
                    issues.append(f"Missing required field {rf} in {table}#{rid}")

    # FK checks
    u_ids = {u["id"] for u in data.get("users", [])}
    c_ids = {c["id"] for c in data.get("categories", [])}
    a_ids = {a["id"] for a in data.get("articles", [])}
    s_ids = {s["id"] for s in data.get("summaries", [])}

    for u in data.get("users", []):
        if "_demo_password" in u or u.get("password") == "Pass1234":
            issues.append(f"Plaintext password detected in users.json#{u['id']}")
        if u.get("role") not in ("researcher", "admin"):
            issues.append(f"Invalid role in users.json#{u['id']}")
    for a in data.get("articles", []):
        if a["owner_id"] not in u_ids:
            issues.append(f"Broken owner_id FK in articles#{a['id']}")
        if a.get("category_id") is not None and a["category_id"] not in c_ids:
            issues.append(f"Broken category_id FK in articles#{a['id']}")
    for r in data.get("reading_records", []):
        if r["user_id"] not in u_ids or r["article_id"] not in a_ids:
            issues.append(f"Broken FK in reading_records#{r['id']}")
        if r["status"] not in ("queued", "reading", "completed"):
            issues.append(f"Invalid reading status in reading_records#{r['id']}")
    for sh in data.get("article_shares", []):
        if sh["article_id"] not in a_ids or sh["recipient_id"] not in u_ids:
            issues.append(f"Broken FK in article_shares#{sh['id']}")
    for att in data.get("summary_attachments", []):
        if att["summary_id"] not in s_ids:
            issues.append(f"Broken summary_id FK in summary_attachments#{att['id']}")

    # Static HTML/JS checks: skip links, raw emojis/stars, forbidden patterns
    html_files = sorted(glob.glob(os.path.join(ROOT, "*.html")) + glob.glob(os.path.join(ROOT, "*/*.html")))
    emoji_re = re.compile(r'[\U0001F300-\U0001FAFF\u2600-\u27BF★☆⭐]')
    raw_emoji_hits = []
    for hf in html_files:
        with open(hf, encoding="utf-8") as f:
            txt = f.read()
        rel = os.path.relpath(hf, ROOT)
        if 'class="skip-link"' not in txt or 'id="main-content"' not in txt:
            issues.append(f"Missing skip-link or #main-content in {rel}")
        if 'dir="rtl"' not in txt or 'lang="fa"' not in txt:
            issues.append(f"Missing dir=rtl/lang=fa in {rel}")
        found = [c for c in emoji_re.findall(txt) if c not in ("✕", "✓")]
        if found:
            raw_emoji_hits.append(f"{rel}: {''.join(set(found))}")

    for jf in sorted(glob.glob(os.path.join(ROOT, "assets/js/**/*.js"), recursive=True)):
        with open(jf, encoding="utf-8") as f:
            txt = f.read()
        rel = os.path.relpath(jf, ROOT)
        found = [c for c in emoji_re.findall(txt) if c not in ("✕", "✓")]
        if found:
            raw_emoji_hits.append(f"{rel}: {''.join(set(found))}")

    if raw_emoji_hits:
        issues.append(f"Raw UI emojis/stars found: {raw_emoji_hits}")

    return {
        "tables_checked": len(data),
        "html_pages_checked": len(html_files),
        "issues": issues,
        "passed": len(issues) == 0,
    }


def make_driver():
    opts = Options()
    opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--allow-file-access-from-files")
    opts.add_argument("--disable-web-security")
    opts.set_capability("goog:loggingPrefs", {"browser": "ALL"})
    opts.page_load_strategy = "eager"
    return webdriver.Chrome(options=opts)


def run_browser_matrix(driver):
    failures = []
    unlabeled_live = []
    total = 0
    passed = 0

    for mode_name, w, h, is_mobile, theme in VIEWPORT_MATRIX:
        driver.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {
            "width": w, "height": h, "deviceScaleFactor": 1, "mobile": is_mobile
        })
        for rel_path, sess in PAGES:
            total += 1
            driver.get(BASE_URL + "/index.html")
            time.sleep(0.08)
            driver.execute_script(
                "localStorage.setItem('pajouheshnegar_phase2_session_v1', arguments[0]); localStorage.setItem('pajouheshnegar_theme_v1', arguments[1]);",
                sess, theme
            )
            driver.get(BASE_URL + "/" + rel_path)
            time.sleep(0.22)

            logs = [
                l["message"]
                for l in driver.get_log("browser")
                if l["level"] == "SEVERE" and "fonts.g" not in l["message"] and "favicon" not in l["message"]
            ]
            diag = driver.execute_script("""
                const ov = document.documentElement.scrollWidth - window.innerWidth;
                const txt = document.body.innerText || '';
                const hasLeak = /\\bundefined\\b|\\bNaN\\b|\\[object Object\\]/.test(txt);
                const hasSkip = Boolean(document.querySelector('a.skip-link[href="#main-content"]'));
                const hasMain = Boolean(document.getElementById('main-content'));
                const unlabeled = [];
                document.querySelectorAll('input:not([type="hidden"]), select, textarea').forEach(el => {
                  const st = getComputedStyle(el);
                  if (st.display === 'none' || st.visibility === 'hidden') return;
                  const id = el.id;
                  const hasLabel = (id && document.querySelector(`label[for="${CSS.escape(id)}"]`))
                    || Boolean(el.closest('label'))
                    || Boolean(el.getAttribute('aria-label'))
                    || Boolean(el.getAttribute('aria-labelledby'));
                  if (!hasLabel) unlabeled.push(el.tagName + '#' + (id || el.name || 'anon'));
                });
                return { ov, hasLeak, hasSkip, hasMain, unlabeled };
            """)
            if mode_name == "desktop_1440_dark" and diag["unlabeled"]:
                unlabeled_live.append({"page": rel_path, "controls": diag["unlabeled"]})

            page_ok = (
                len(logs) == 0
                and diag["ov"] <= 2
                and not diag["hasLeak"]
                and diag["hasSkip"]
                and diag["hasMain"]
            )
            if page_ok:
                passed += 1
            else:
                failures.append({
                    "mode": mode_name,
                    "page": rel_path,
                    "js_errors": logs,
                    "overflow_px": diag["ov"],
                    "has_leak": diag["hasLeak"],
                    "has_skip": diag["hasSkip"],
                    "has_main": diag["hasMain"],
                })

    return {
        "total_renders": total,
        "passed_renders": passed,
        "failed_renders": len(failures),
        "failures": failures[:15],
        "live_unlabeled_controls": unlabeled_live,
    }


def run_e2e_and_security(driver):
    driver.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {
        "width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False
    })

    def sclick(el):
        driver.execute_script("arguments[0].scrollIntoView({block:'center'}); arguments[0].click();", el)

    def load(rel_path, session=None, reset=False, theme="dark"):
        driver.get(BASE_URL + "/index.html")
        time.sleep(0.15)
        if reset:
            driver.execute_script("localStorage.clear();")
        if session is not None:
            driver.execute_script("localStorage.setItem('pajouheshnegar_phase2_session_v1', arguments[0]);", str(session))
        driver.execute_script("localStorage.setItem('pajouheshnegar_theme_v1', arguments[0]);", theme)
        driver.get(BASE_URL + "/" + rel_path)
        time.sleep(0.45)

    res = {}

    # 1. XSS in Personal Note & Comment
    load("articles/detail.html?id=1", session="1", reset=True)
    xss_payload = '<img src=x onerror="window.__xss=1"><b>XSS_SAFE</b>'
    sclick(driver.find_element(By.CSS_SELECTOR, '[data-tab="notes"]'))
    time.sleep(0.2)
    driver.find_element(By.ID, "note-content").clear()
    driver.find_element(By.ID, "note-content").send_keys(xss_payload)
    sclick(driver.find_element(By.CSS_SELECTOR, '#note-form button[type="submit"]'))
    time.sleep(0.25)
    sclick(driver.find_element(By.CSS_SELECTOR, '[data-tab="comments"]'))
    time.sleep(0.2)
    driver.find_element(By.ID, "cmt-content").clear()
    driver.find_element(By.ID, "cmt-content").send_keys(xss_payload)
    sclick(driver.find_element(By.CSS_SELECTOR, '#comment-form button[type="submit"]'))
    time.sleep(0.25)
    res["sec_xss_note_and_comment_blocked"] = (
        not driver.execute_script("return Boolean(window.__xss);")
        and "<b>XSS_SAFE</b>" in driver.find_element(By.TAG_NAME, "body").text
    )

    # 2. Poisoned localStorage javascript: URL render guard
    driver.execute_script("""
        const st = JSON.parse(localStorage.getItem('pajouheshnegar_phase2_state_v1'));
        st.articles.find(a => a.id === 1).source_url = 'javascript:window.__xss_url=1';
        localStorage.setItem('pajouheshnegar_phase2_state_v1', JSON.stringify(st));
    """)
    driver.get(BASE_URL + "/articles/detail.html?id=1")
    time.sleep(0.4)
    res["sec_poisoned_js_url_blocked_at_render"] = not driver.execute_script(
        "return Array.from(document.querySelectorAll('a[href]')).some(a => (a.getAttribute('href')||'').toLowerCase().startsWith('javascript:'));"
    )

    # 3. BR-01, BR-02, BR-03 & No Plaintext Password in localStorage + Login with newly registered demo verifier
    load("auth/register.html", session="guest", reset=True)
    driver.find_element(By.CSS_SELECTOR, '[name="display_name"], #display_name').send_keys("پژوهشگر تست")
    driver.find_element(By.CSS_SELECTOR, '[name="username"], #username').send_keys("arshia_s")
    driver.find_element(By.CSS_SELECTOR, '[name="email"], #email').send_keys("qa_new@test.ir")
    driver.find_element(By.CSS_SELECTOR, '[name="password"], #password').send_keys("StrongPass99")
    driver.find_element(By.CSS_SELECTOR, '[name="password2"], #password2').send_keys("StrongPass99")
    sclick(driver.find_element(By.CSS_SELECTOR, 'form button[type="submit"]'))
    time.sleep(0.2)
    res["br01_duplicate_username_blocked"] = "register.html" in driver.current_url

    u_el = driver.find_element(By.CSS_SELECTOR, '[name="username"], #username')
    p1_el = driver.find_element(By.CSS_SELECTOR, '[name="password"], #password')
    p2_el = driver.find_element(By.CSS_SELECTOR, '[name="password2"], #password2')
    u_el.clear(); u_el.send_keys("qa_researcher_99")
    p1_el.clear(); p1_el.send_keys("123")
    p2_el.clear(); p2_el.send_keys("123")
    sclick(driver.find_element(By.CSS_SELECTOR, 'form button[type="submit"]'))
    time.sleep(0.2)
    res["br02_weak_password_blocked"] = "register.html" in driver.current_url

    p1_el.clear(); p1_el.send_keys("StrongPass99")
    p2_el.clear(); p2_el.send_keys("StrongPass99")
    sclick(driver.find_element(By.CSS_SELECTOR, 'form button[type="submit"]'))
    time.sleep(0.45)
    raw_ls = driver.execute_script("return localStorage.getItem('pajouheshnegar_phase2_state_v1') || '';")
    st_users = json.loads(raw_ls).get("users", []) if raw_ls else []
    new_u = [u for u in st_users if u.get("username") == "qa_researcher_99"]
    res["br03_valid_register_researcher"] = (len(new_u) == 1 and new_u[0].get("role") == "researcher" and "dashboard.html" in driver.current_url)
    res["sec_no_plaintext_password_in_localstorage"] = (
        "StrongPass99" not in raw_ls
        and "_demo_password" not in raw_ls
        and len(new_u) == 1
        and str(new_u[0].get("password", "")).startswith("demo_client_only_v1$")
    )

    # Verify login works with the newly registered account using StrongPass99
    load("auth/login.html", session="guest", reset=False)
    driver.find_element(By.CSS_SELECTOR, '[name="identifier"], #identifier').send_keys("qa_researcher_99")
    driver.find_element(By.CSS_SELECTOR, '[name="password"], #password').send_keys("StrongPass99")
    sclick(driver.find_element(By.CSS_SELECTOR, 'form button[type="submit"]'))
    time.sleep(0.45)
    res["auth_login_with_demo_verifier_ok"] = "dashboard.html" in driver.current_url

    # 4. BR-04 Inactive user blocked
    load("auth/login.html", session="guest", reset=True)
    driver.find_element(By.CSS_SELECTOR, '[name="identifier"], #identifier').send_keys("mahdi_r")
    driver.find_element(By.CSS_SELECTOR, '[name="password"], #password').send_keys("Pass1234")
    sclick(driver.find_element(By.CSS_SELECTOR, 'form button[type="submit"]'))
    time.sleep(0.2)
    res["br04_inactive_user_blocked"] = "login.html" in driver.current_url

    # 5. BR-07, BR-08, BR-11 on articles/create.html
    load("articles/create.html", session="1", reset=True)
    driver.find_element(By.ID, "art-title").send_keys("مقاله تستی E2E")
    driver.find_element(By.ID, "art-authors").send_keys("نویسنده تست")
    driver.find_element(By.ID, "art-year").clear(); driver.find_element(By.ID, "art-year").send_keys("2025")
    sclick(driver.find_element(By.CSS_SELECTOR, 'form button[type="submit"]'))
    time.sleep(0.2)
    res["br07_missing_pdf_and_url_blocked"] = "create.html" in driver.current_url

    driver.find_element(By.ID, "art-source-url").send_keys("https://example.org/p1")
    driver.find_element(By.ID, "art-doi").send_keys("https://doi.org/10.1145/3613904.3642101")
    sclick(driver.find_element(By.CSS_SELECTOR, 'form button[type="submit"]'))
    time.sleep(0.2)
    res["br08_duplicate_doi_normalized_blocked"] = "create.html" in driver.current_url

    driver.find_element(By.ID, "art-doi").clear(); driver.find_element(By.ID, "art-doi").send_keys("10.9999/e2e-unique-2026")
    driver.find_element(By.ID, "art-source-url").clear(); driver.find_element(By.ID, "art-source-url").send_keys("https://example.org/p1")
    sclick(driver.find_element(By.CSS_SELECTOR, 'form button[type="submit"]'))
    time.sleep(0.45)
    st = driver.execute_script("return JSON.parse(localStorage.getItem('pajouheshnegar_phase2_state_v1') || '{}');")
    created = [a for a in st.get("articles", []) if a.get("title") == "مقاله تستی E2E"]
    auto_rr = [r for r in st.get("reading_records", []) if created and r.get("article_id") == created[0]["id"] and r.get("user_id") == 1 and r.get("status") == "queued"]
    res["br11_create_article_auto_queued_record"] = (len(created) == 1 and len(auto_rr) == 1)

    # 6. BR-25/26 Reading status transitions
    load("reading-list.html", session="1", reset=True)
    res["br25_26_reading_status_transitions"] = bool(driver.execute_script("""
        const st = PN_STORE.getState();
        const user = st.users.find(u => u.id === 1);
        const q = st.reading_records.find(r => r.user_id === 1 && r.status === 'queued');
        const res1 = PN_STORE.setReadingStatus(user, q.article_id, 'completed');
        const r1 = PN_STORE.getState().reading_records.find(r => r.id === q.id);
        const s1 = Boolean(res1.ok && r1.status === 'completed' && r1.started_at && r1.finished_at && r1.started_at === r1.finished_at);
        const savedStart = r1.started_at;
        const res2 = PN_STORE.setReadingStatus(user, q.article_id, 'reading');
        const r2 = PN_STORE.getState().reading_records.find(r => r.id === q.id);
        const s2 = Boolean(res2.ok && r2.status === 'reading' && r2.finished_at === null && r2.started_at === savedStart);
        return s1 && s2;
    """))

    # 7. RBAC, Privacy, BR-05, BR-13, BR-17, R-01..R-04
    load("admin-panel/users.html", session="1", reset=True)
    res["rbac_researcher_admin_403"] = "403.html" in driver.current_url

    load("articles/detail.html?id=1", session="6", reset=False)
    res["privacy_admin_private_article_404"] = "404.html" in driver.current_url

    load("articles/detail.html?id=2", session="3", reset=False)
    res["privacy_revoked_user_article_404"] = "404.html" in driver.current_url

    load("my-records.html", session="3", reset=False)
    res["br17_revoked_user_my_records_visible"] = "my-records.html" in driver.current_url and len(driver.find_element(By.TAG_NAME, "body").text) > 150

    load("admin-panel/users.html", session="6", reset=False)
    res["br05_admin_self_deactivate_disabled"] = bool(driver.execute_script("const b=document.querySelector('[data-toggle-active=\"6\"]'); return Boolean(b && b.disabled);"))

    load("admin-panel/categories.html", session="6", reset=False)
    res["br13_category_with_articles_delete_blocked"] = bool(driver.execute_script("""
        const st = PN_STORE.getState();
        const admin = st.users.find(u => u.id === 6);
        const usedCat = st.articles.find(a => a.category_id)?.category_id;
        return usedCat ? !PN_STORE.deleteCategory(admin, usedCat).ok : false;
    """))

    load("admin-panel/reports.html", session="6", reset=False)
    rep_txt = driver.find_element(By.TAG_NAME, "body").text
    res["reports_r01_to_r04_rendered"] = all(k in rep_txt for k in ("R-01", "R-02", "R-03", "R-04"))

    # 8. State Corruption & Controlled Recovery (partial repair preserves valid data + critical quarantine)
    load("dashboard.html", session="1", reset=True)
    driver.execute_script("""
        const st = JSON.parse(localStorage.getItem('pajouheshnegar_phase2_state_v1'));
        st.articles.push({ id: 999, owner_id: 1, category_id: null, title: 'مقاله محفوظ کاربر', authors: 'تست', publication_year: 2025, doi: null, abstract: '', keywords: '', source_url: 'https://example.org/keep', pdf_file: null, created_at: '2026-01-01T00:00:00Z', title_normalized: 'مقاله محفوظ کاربر', doi_normalized: null });
        delete st.orphaned_file_queue; // simulate partial missing table
        localStorage.setItem('pajouheshnegar_phase2_state_v1', JSON.stringify(st));
    """)
    driver.get(BASE_URL + "/dashboard.html")
    time.sleep(0.45)
    partial_ok = driver.execute_script("""
        const rep = PN_STORE.getLastRecoveryReport();
        const st = PN_STORE.getState();
        return Boolean(rep && rep.status === 'repaired' && Array.isArray(st.orphaned_file_queue) && st.articles.some(a => a.id === 999));
    """)
    res["store_partial_corruption_repaired_preserving_data"] = bool(partial_ok)

    # Unparseable JSON quarantine & seed reset
    driver.execute_script("localStorage.setItem('pajouheshnegar_phase2_state_v1', '{BROKEN_JSON!!!');")
    driver.get(BASE_URL + "/dashboard.html")
    time.sleep(0.45)
    critical_ok = driver.execute_script("""
        const rep = PN_STORE.getLastRecoveryReport();
        const st = PN_STORE.getState();
        const backup = localStorage.getItem('pajouheshnegar_phase2_corrupt_backup_v1');
        return Boolean(rep && rep.status === 'reset_to_seed' && backup === '{BROKEN_JSON!!!' && st.users.length >= 7);
    """)
    res["store_critical_corruption_quarantined_and_reset"] = bool(critical_ok)

    # 9. Accessible Modal: Focus Trap, aria-labelledby/describedby, inert background, Escape & Focus Restore
    load("dashboard.html", session="1", reset=True)
    modal_diag = driver.execute_script("""
        const trigger = Array.from(document.querySelectorAll('#pn-header button')).find(b => b.offsetParent !== null);
        trigger.focus();
        window.__modalPromise = PN_UI.confirmModal({ title: 'تست دسترس‌پذیری مودال', bodyHtml: '<p>متن آزمایشی</p>', confirmLabel: 'تأیید' });
        return true;
    """)
    time.sleep(0.25)
    modal_open_ok = driver.execute_script("""
        const dlg = document.querySelector('[role="dialog"][aria-modal="true"]');
        const shell = document.querySelector('.app-shell');
        const hasIds = Boolean(dlg && dlg.getAttribute('aria-labelledby') && dlg.getAttribute('aria-describedby')
          && document.getElementById(dlg.getAttribute('aria-labelledby'))
          && document.getElementById(dlg.getAttribute('aria-describedby')));
        const focusInside = Boolean(dlg && dlg.contains(document.activeElement));
        const bgInert = Boolean(shell && shell.getAttribute('aria-hidden') === 'true');
        return hasIds && focusInside && bgInert;
    """)
    # Send Escape key to close modal and verify focus returns
    driver.switch_to.active_element.send_keys(Keys.ESCAPE)
    time.sleep(0.2)
    modal_close_ok = driver.execute_script("""
        const dlg = document.querySelector('[role="dialog"][aria-modal="true"]');
        const shell = document.querySelector('.app-shell');
        const trigger = Array.from(document.querySelectorAll('#pn-header button')).find(b => b.offsetParent !== null);
        return !dlg && shell.getAttribute('aria-hidden') === null && document.activeElement === trigger;
    """)
    res["a11y_modal_focus_trap_aria_inert_escape_restore"] = bool(modal_open_ok and modal_close_ok)

    return {
        "total": len(res),
        "passed": sum(1 for v in res.values() if v),
        "failed": sum(1 for v in res.values() if not v),
        "results": res,
    }


def main():
    static_res = run_json_and_static_checks()
    driver = make_driver()
    try:
        matrix_res = run_browser_matrix(driver)
        e2e_res = run_e2e_and_security(driver)
    finally:
        driver.quit()

    summary = {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "static_and_json_contract": static_res,
        "browser_matrix_114": matrix_res,
        "e2e_security_a11y": e2e_res,
        "all_passed": (
            static_res["passed"]
            and matrix_res["failed_renders"] == 0
            and len(matrix_res["live_unlabeled_controls"]) == 0
            and e2e_res["failed"] == 0
        ),
    }
    out_path = os.path.join(ROOT, "tests", "last_qa_results.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)

    print(json.dumps(summary, ensure_ascii=False, indent=2))
    sys.exit(0 if summary["all_passed"] else 1)


if __name__ == "__main__":
    main()
