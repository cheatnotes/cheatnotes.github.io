# Model Context Protocol Cheat Sheet

Create a local MCP tool with Python, inspect its schema and call it over a standard input/output connection.

## Quick reference

| Term | Purpose |
| --- | --- |
| `Host` | Application coordinating connections |
| `Client` | Protocol session for a server |
| `Server` | Exposes capabilities |
| `stdio` | Local subprocess transport |

## Before you start

Use Python 3.11 or later with the MCP Python SDK 1.x in an isolated environment. The tool reads a fixed in-memory catalog.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `server.py`

```python
from mcp.server.fastmcp import FastMCP

app = FastMCP("notes")
@app.tool()
def release(service: str) -> str:
    """Return the sample release for one service."""
    return {"web": "1.2", "api": "2.0"}.get(service, "unknown")

if __name__ == "__main__":
    app.run(transport="stdio")
```

### `client.py`

```python
import asyncio, sys
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

async def main():
    params = StdioServerParameters(command=sys.executable, args=["server.py"])
    async with stdio_client(params) as (reader, writer):
        async with ClientSession(reader, writer) as session:
            await session.initialize()
            tools = await session.list_tools()
            print(tools.tools[0].inputSchema)
            result = await session.call_tool("release", {"service": "api"})
            print(result.content[0].text)

asyncio.run(main())
```

## Prepare an isolated environment

```bash
python3 -m venv .venv
. .venv/bin/activate
python -m pip install 'mcp>=1.9,<2'
```

Keep both scripts together. The client launches the server with its own Python interpreter.

## Discover and call the tool

```bash
python client.py
```

The printed schema should require a string named service. The final line should be 2.0. Change api to an unknown service and confirm the fallback.

## Troubleshooting

**Session closes early** — Run the client from the starter folder and check that the active interpreter can import mcp.

**Protocol errors** — Reserve server standard output for MCP traffic. Send diagnostics to standard error.

## Further reading

[Model Context Protocol documentation](https://modelcontextprotocol.io/docs/develop/build-server)
