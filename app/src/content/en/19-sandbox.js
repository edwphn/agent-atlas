ATLAS.addChapter({
  lang: 'en',
  id: 'sandbox',
  num: 19,
  part: 'other',
  title: 'The sandbox',
  subtitle: 'An isolated environment where the agent runs commands',
  lead: 'The sandbox is an isolated environment for an AI agent. It protects the main system: the agent works freely with the project, while access to other files, keys and the network is limited.',
  checked: '2026-12-12',
  related: ['security', 'longrun'],
  blocks: [
    {
      type: 'table',
      title: 'Approaches to isolation',
      head: ['Approach', 'What is inside the isolation', 'Setup'],
      rows: [
        ['The <code>/sandbox</code> command in Claude Code', 'only Bash, PowerShell and Monitor commands and everything they start; Docker and localhost through exclusions', 'minimal on macOS, low on Linux'],
        ['Anthropic sandbox-runtime', 'the whole Claude Code process: file tools, MCP, hooks; Docker and localhost through exclusions', 'low, beta'],
        ['Container', 'the whole development environment; your DBs and Docker stay outside, need forwarding', 'medium'],
        ['Virtual machine', 'the whole OS with its own kernel; your computer stays outside', 'high'],
        ['Anthropic cloud', 'a throwaway Anthropic VM per session; the laptop is not visible', 'none, needs a subscription'],
        ['Own VM in the cloud (Azure)', 'your VM, you set the network and access yourself; the laptop is not visible, a dev database nearby in the cloud', 'high: you pay and maintain it']
      ]
    },
    {
      type: 'concept',
      id: 'bash-only',
      title: 'The sandbox isolates only commands',
      essence: 'What is isolated are the commands the agent runs: Bash and everything started from it. Reading and editing files, MCP servers and hooks run past the sandbox.',
      body: '<p>So the sandbox is not full protection. A file closed to a command can still be opened by the agent with the Read tool if the rules allow it. To isolate the agent itself as a whole, run it in a container, a VM or the cloud.</p>',
      status: 'stable',
      sources: [
        { title: 'Claude Code docs: Bash sandboxing overview', url: 'https://code.claude.com/docs/en/sandboxing' },
        { title: 'Claude Code docs: Sandbox environments', url: 'https://code.claude.com/docs/en/sandbox-environments' }
      ]
    },
    { type: 'lab', id: 'sandbox' },
    {
      type: 'versus',
      title: 'Sandbox or container',
      left: { title: 'The /sandbox command', items: ['your own project, every day', 'you need the local database, Docker and IDE at hand', 'you want fewer permission prompts through auto-allow'] },
      right: { title: 'Container, VM or cloud', items: ['the agent works for hours unattended, with <code>--dangerously-skip-permissions</code>', 'someone else’s unreviewed code', 'you also need to close file tools, MCP and hooks', 'your own VM in the cloud, if you need your own networks, Azure DevOps or a dev database nearby'] }
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'The sandbox is on. Claude reads ~/.ssh/id_ed25519 with the Read tool, not with cat. What decides whether it gets the file?',
      options: [
        { t: 'Permission rules: Read runs outside the sandbox', ok: true, why: 'The sandbox covers only Bash, PowerShell and Monitor. Read follows permission rules and the mode. To close it for good, use the rule deny Read(~/.ssh/**).' },
        { t: 'The sandbox: ~/.ssh is hidden, so the file cannot be read', ok: false, why: '~/.ssh is hidden only from sandboxed commands. Read sees it if permission rules let it.' },
        { t: 'Nothing: with auto-allow the read passes silently', ok: false, why: 'Auto-allow approves sandboxed Bash commands. It has nothing to do with Read.' },
        { t: 'Read is always blocked while the sandbox is on', ok: false, why: 'The sandbox does not block Read at all: it runs inside the Claude Code process.' }
      ]
    }
  ]
});
