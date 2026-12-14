import assert from "node:assert/strict"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../", import.meta.url))
const read = (file) => readFileSync(join(root, file), "utf8")
const names = ["webscrapingapi", "webscrapingapi-build"]

test("the plugin uses one required private token for the hosted server", () => {
    const plugin = JSON.parse(read(".cursor-plugin/plugin.json"))
    const config = JSON.parse(read("mcp.json"))
    const variable = "WEBSCRAPINGAPI_MCP_TOKEN"
    assert.equal(plugin.name, "webscrapingapi")
    assert.equal(plugin.license, "MIT")
    assert.match(plugin.version, /^\d+\.\d+\.\d+$/u)
    assert.ok(statSync(join(root, plugin.logo)).isFile())
    assert.equal(plugin.variables.type, "object")
    assert.deepEqual(plugin.variables.required, [variable])
    const token = plugin.variables.properties[variable]
    assert.equal(token.type, "string")
    assert.equal(token.default, undefined)
    assert.deepEqual(config.mcpServers, {
        [plugin.name]: {
            url: "https://mcp.webscrapingapi.com/mcp",
            headers: { Authorization: "Bearer ${WEBSCRAPINGAPI_MCP_TOKEN}" },
        },
    })
})

test("both advertised skills have matching names and single-line descriptions", () => {
    assert.deepEqual(readdirSync(join(root, "skills")).sort(), names)
    for (const name of names) {
        const text = read(`skills/${name}/SKILL.md`).replaceAll("\r\n", "\n")
        const [start, fields, body] = text.split(/^---\n/mu)
        assert.equal(start, "")
        assert.ok(body?.trim(), name)
        const metadata = Object.fromEntries(fields.trim().split("\n").map(line => {
            const field = /^([a-z-]+): (.+)$/u.exec(line)
            assert.ok(field, name)
            return [field[1], field[2]]
        }))
        assert.equal(metadata.name, name)
        assert.ok(metadata.description?.length > 0 && metadata.description.length <= 1024, name)
        assert.equal(metadata.license, "MIT")
        assert.ok(read("README.md").includes(`--skill ${name}`))
    }
})

for (const name of names) {
    test(`${name} ships its own references and valid JSON examples`, () => {
        const dir = join(root, "skills", name)
        const reachable = new Set([join(dir, "SKILL.md")])
        for (const file of reachable) {
            const text = readFileSync(file, "utf8")
            for (const [, href] of text.matchAll(/\]\(([^)]+)\)/gu)) {
                if (href.startsWith("https://")) continue
                const target = resolve(dirname(file), href)
                assert.ok(!relative(dir, target).startsWith(".."), href)
                assert.ok(statSync(target).isFile(), href)
                reachable.add(target)
            }
            for (const [, json] of text.matchAll(/```json\r?\n([\s\S]*?)```/gu)) {
                assert.doesNotThrow(() => JSON.parse(json), file)
            }
        }
        for (const file of readdirSync(dir, { recursive: true, withFileTypes: true })) {
            if (file.isDirectory()) continue
            assert.ok(file.isFile() && reachable.has(join(file.parentPath, file.name)), file.name)
        }
    })
}

test("installation instructions use the npm CLI and separate the two skills", () => {
    const readme = read("README.md")
    assert.ok(readme.includes("npx -y wsa-cli@latest init --browser"))
    assert.ok(readme.includes("npx -y wsa-cli@latest setup build --browser"))
    for (const file of ["README.md", ...readdirSync(join(root, "skills"), { recursive: true })
        .filter(file => file.endsWith(".md")).map(file => join("skills", file))]) {
        assert.doesNotMatch(read(file), /github:webscrapingapi\/cli|\bwebscrapingapi-cli\b/iu, file)
    }
})

test("every research tool has a selector entry and a complete MCP example", () => {
    const skill = read("skills/webscrapingapi/SKILL.md")
    const references = read("skills/webscrapingapi/references/tools.md")
    const expected = new Set([
        "web_search", "web_read", "web_read_more", "serp_search", "data_fetch",
        "ai_ask", "job_status", "browser_interact", "account_usage",
    ])
    const listed = Array.from(skill.matchAll(/^\| `([a-z_]+)` \|/gmu), match => match[1])
    assert.deepEqual(new Set(listed), expected)
    const documented = new Set()
    for (const [, json] of references.matchAll(/```json\r?\n([\s\S]*?)```/gu)) {
        const example = JSON.parse(json)
        assert.deepEqual(Object.keys(example).sort(), ["arguments", "name"])
        assert.equal(example.arguments?.constructor, Object, example.name)
        documented.add(example.name)
    }
    assert.deepEqual(documented, expected)
})

test("build examples do not expose credential-bearing request URLs or raw error bodies", () => {
    const dir = "skills/webscrapingapi-build"
    for (const file of readdirSync(join(root, dir), { recursive: true })) {
        if (!file.endsWith(".md")) continue
        const markdown = read(join(dir, file))
        for (const [, code] of markdown.matchAll(/```(?:python|py|js|ts|javascript|typescript)\r?\n([\s\S]*?)```/giu)) {
            assert.doesNotMatch(code, /\.raise_for_status\s*\(/u, file)
            assert.doesNotMatch(code, /throw\b[^;]*\bresponse\.(?:text|json|url)\b/u, file)
        }
    }
})

test("build guidance distinguishes submissions, receipts and snapshot retrieval", () => {
    const ref = file => read(`skills/webscrapingapi-build/references/${file}.md`)
    const serp = ref("serp-api")
    assert.doesNotMatch(serp, /google_maps_reviews/u)
    for (const term of ["google_async", "https://ecom.webscrapingapi.com/v1", "snapshot_id", "type=serp"]) {
        assert.ok(serp.includes(term), term)
    }
    const data = ref("data-api")
    assert.match(data, /`engine=bestbuy`/u)
    assert.match(data, /`bestbuy_async`/u)
    for (const term of ["status=accepted", "status=running", "status=failed", "snapshot_id", "operation_id"]) {
        assert.ok(ref("errors").includes(term), term)
    }
})

test("public instructions and plugin configuration contain no embedded credentials", () => {
    const sensitive = /wsa_mcp_[a-f0-9]{64}|(?:sk-wsa-(?:test-)?|cpm_)[a-f0-9]{40,}|[?&]api_key=[a-z0-9_-]+/iu
    for (const dir of ["skills", ".cursor-plugin"]) {
        for (const entry of readdirSync(join(root, dir), { recursive: true, withFileTypes: true })) {
            if (!entry.isFile()) continue
            const text = readFileSync(join(entry.parentPath, entry.name), "utf8")
            assert.ok(!sensitive.test(text), `Check credentials in ${entry.name}`)
        }
    }
    for (const file of ["README.md", "mcp.json"]) {
        assert.ok(!sensitive.test(read(file)), `Check credentials in ${file}`)
    }
})
