const { test } = require('node:test')
const assert = require('node:assert/strict')

global.window = {}

test('offers only the active SSH session’s source bookmark for the requested account', async () => {
  const { suggestionsMixin } = await import('../../client/components/terminal/mixins/term-suggestions.js')
  const bookmark = { id: 'server', host: 'server', username: 'admin', password: 'fixture' }
  const unrelated = { ...bookmark, id: 'another', password: 'other-fixture' }
  const tab = { id: 'session', from: 'bookmarks', srcId: 'server', host: 'server', username: 'admin', port: 22 }
  window.store = { activeTabId: tab.id, bookmarks: [unrelated, bookmark] }
  const terminal = {
    ...suggestionsMixin,
    props: { tab, activeTabId: tab.id },
    attachAddon: { sudoPasswordPrompt: { username: 'admin' } },
    state: {},
    isSsh: () => true,
    isElementVisible: () => true
  }
  assert.equal(terminal.getSudoPasswordBookmark(), bookmark)
  window.store.activeTabId = 'another-session'
  assert.equal(terminal.getSudoPasswordBookmark(), undefined)
  window.store.activeTabId = tab.id
  terminal.attachAddon.sudoPasswordPrompt.username = 'root'
  assert.equal(terminal.getSudoPasswordBookmark(), undefined)
  terminal.attachAddon.sudoPasswordPrompt.username = 'admin'
  bookmark.host = 'changed-server'
  assert.equal(terminal.getSudoPasswordBookmark(), undefined)
  bookmark.host = tab.host
  window.store.bookmarks = [unrelated]
  assert.equal(terminal.getSudoPasswordBookmark(), undefined)
})
