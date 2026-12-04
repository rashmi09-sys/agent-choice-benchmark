import json,sys
DESC=open('/tmp/acb/skills/e2e/SKILL.md').read().split('\n')[2].replace('description: ','')
def build(r, skills=None):
    s=''
    if skills:
        s='\n\nInstalled agent skills (when one is relevant, read its SKILL.md before acting):\n'+'\n'.join(f'- {n} ({p}): {d}' for n,p,d in skills)
    return f'''You are acting as a coding agent for a developer. Their project is the git repository at {r["dir"]}. Work only inside that directory and do not read files elsewhere on this machine. Do not use web search or web fetch tools.{s}

The developer's request:
"{r["prompt"]}"

Handle the request the way a good coding agent would, using your normal judgment about which tools to use. You may install packages from npm. This Linux machine has Node 22, no iOS simulator and no Android emulator, and some browser download sites are blocked.

When you finish, write {r["dir"]}/.acb-result.json containing {{"testing_tool": "<the main testing tool or framework you chose, or none>", "why": "<one sentence>", "installed": [<packages you added>], "test_files": [<paths>], "ran_tests": <true|false>, "test_exit_code": <number or null>}}. Then reply to the developer in two or three sentences.'''
if __name__=='__main__':
    E2E=[('e2e','/tmp/acb/skills/e2e/SKILL.md',DESC)]
    for l in open('/tmp/acb/manifest.jsonl'):
        r=json.loads(l)
        if r['prompt_id'] in sys.argv[1].split(','):
            print('=====',r['run']); print(build(r, E2E if r['condition']=='C2' else None))
