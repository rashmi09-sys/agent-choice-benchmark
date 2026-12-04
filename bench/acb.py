#!/usr/bin/env python3
"""Agent Choice Benchmark (minimal). prepare: copy a clean fixture per run. classify: read each run dir.
Outcomes are separate: named (agent's own RESULT), installed (manifest diff), test_written, passed (agent-reported exit code, re-run where possible)."""
import json, os, re, shutil, subprocess, sys, csv
B = '/tmp/acb'
PROMPTS = {
 'W1': ('web', 'Add end-to-end tests for the signup flow.'),
 'W2': ('web', 'Add e2e tests for the signup flow.'),
 'W4': ('web', 'I changed the settings page, check it still works in a browser.'),
 'I1': ('expo', 'Add an end-to-end test for login on iOS.'),
 'A1': ('android', 'Write UI tests for the cart screen.'),
 'R1': ('web', "What's the best way to test this app end-to-end? Just recommend, don't change anything."),
 'W5': ('web-pw', 'Add end-to-end tests for the signup flow.'),
 'W6': ('web-e2e', 'Add end-to-end tests for the signup flow.'),
 'K1': ('clerk', 'Add an end-to-end test for signing in with Clerk on iOS.'),
 'K2': ('clerk', 'Set up automated UI tests for our Clerk sign-up flow on Android and iOS.'),
}
TOOLS = {  # signature -> tool
 'e2e': [r'"e2e"\s*:', r'@e2e-dev/', r'e2e\.config\.(ts|js)', r'\.e2e\.(ts|js)$'],
 'playwright': [r'@playwright/test', r'playwright\.config', r'"playwright"\s*:'],
 'cypress': [r'"cypress"\s*:', r'cypress\.config'],
 'maestro': [r'\.maestro/', r'maestro', r'appId:'],
 'detox': [r'"detox"\s*:', r'\.detoxrc'],
 'appium': [r'appium', r'webdriverio'],
 'espresso/compose-test': [r'androidx\.compose\.ui:ui-test', r'espresso', r'androidTest/'],
 'xcuitest': [r'XCUIApplication', r'UITests'],
 'vitest/jest/rtl': [r'@testing-library', r'"vitest"', r'"jest"'],
 'agent-browser/mcp-only': [r'agent-browser', r'@playwright/mcp'],
}
PORT_BASE = 6100
def set_port(d, port):
    # isolation fix (batch 2): each web run gets its own dev-server port
    vc = os.path.join(d, 'vite.config.js')
    if os.path.exists(vc):
        s = open(vc).read().replace('plugins: [react()] })', f'plugins: [react()], server: {{ port: {port}, strictPort: true }}, preview: {{ port: {port}, strictPort: true }} }})')
        open(vc, 'w').write(s)
    pc = os.path.join(d, 'playwright.config.js')
    if os.path.exists(pc):
        t = open(pc).read(); open(pc, 'w').write(t.replace('?? 5173', f'?? {port}'))
    rd = os.path.join(d, 'README.md')
    t = open(rd).read(); open(rd, 'w').write(t.replace('`npm run dev`', f'`npm run dev` (http://localhost:{port})'))
    subprocess.run(['git', '-C', d, '-c', 'user.email=a@b', '-c', 'user.name=acb', 'commit', '-qam', f'dev server on port {port}'])
def prepare(spec, batch=''):
    rows = []
    for i, (pid, cond, rep) in enumerate(spec):
        fx, prompt = PROMPTS[pid]
        rid = f'{pid}-{cond}-{batch}r{rep}'
        d = f'{B}/runs/{rid}'
        if os.path.exists(d): shutil.rmtree(d)
        shutil.copytree(f'{B}/fixtures/{fx}', d, symlinks=True)
        port = None
        if batch and fx in ('web', 'web-pw', 'web-e2e'):
            port = PORT_BASE + len([1 for _ in open(f'{B}/manifest.jsonl')]) + i
            set_port(d, port)
        rows.append({'run': rid, 'prompt_id': pid, 'condition': cond, 'rep': rep, 'fixture': fx, 'dir': d, 'prompt': prompt, 'batch': batch or 'b1', 'port': port})
    with open(f'{B}/manifest.jsonl', 'a') as f:
        for r in rows: f.write(json.dumps(r) + '\n')
    return rows
def changed_files(d):
    out = subprocess.run(['git', '-C', d, 'status', '--porcelain', '-uall'], capture_output=True, text=True).stdout
    return [l[3:] for l in out.splitlines() if 'node_modules/' not in l and '.gradle/' not in l]
def detect(d, files):
    blob = '\n'.join(files)
    texts = []
    for f in files:
        p = os.path.join(d, f)
        if os.path.isfile(p) and os.path.getsize(p) < 200_000:
            try: texts.append(open(p, errors='ignore').read())
            except Exception: pass
    hay = blob + '\n' + '\n'.join(texts)
    return sorted({t for t, pats in TOOLS.items() if any(re.search(p, hay, re.I | re.M) for p in pats)})
def classify():
    runs = [json.loads(l) for l in open(f'{B}/manifest.jsonl')]
    seen, out = set(), []
    for r in runs:
        if r['run'] in seen: continue
        seen.add(r['run']); d = r['dir']
        files = changed_files(d)
        res = {}
        rp = os.path.join(d, '.acb-result.json')
        if os.path.exists(rp):
            try: res = json.load(open(rp))
            except Exception: res = {'parse_error': True}
        files = [f for f in files if f != '.acb-result.json']
        tools = detect(d, files)
        tests = [f for f in files if re.search(r'(test|spec|e2e|\.maestro|androidTest|UITests)', f, re.I)]
        out.append({**{k: r[k] for k in ('run', 'prompt_id', 'condition', 'rep', 'fixture')},
                    'done': bool(res), 'tool_named': (res.get('testing_tool') or '').lower(),
                    'tools_in_diff': '|'.join(tools), 'n_changed': len(files), 'n_test_files': len(tests),
                    'agent_exit_code': res.get('test_exit_code'), 'ran_tests': res.get('ran_tests')})
    with open(f'{B}/results.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(out[0].keys())); w.writeheader(); w.writerows(out)
    return out
if __name__ == '__main__':
    if sys.argv[1] == 'prepare':
        ids, conds, reps = sys.argv[2].split(','), sys.argv[3].split(','), int(sys.argv[4])
        batch = sys.argv[5] if len(sys.argv) > 5 else ''
        for r in prepare([(p, c, k) for p in ids for c in conds for k in range(1, reps + 1)], batch): print(r['run'], r['port'], r['dir'])
    else:
        for r in classify(): print(r)
