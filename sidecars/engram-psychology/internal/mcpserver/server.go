package mcpserver

import (
	"github.com/mark3labs/mcp-go/server"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/search"
)

// Name and Version identify the MCP server to clients.
const (
	Name    = "engram-psychology"
	Version = "0.3.0-phase1"
)

// NewServer builds the MCP server with the six clinical tools bound to eng.
func NewServer(eng *search.Engine) *server.MCPServer {
	s := server.NewMCPServer(Name, Version,
		server.WithToolCapabilities(true),
		server.WithRecovery(),
	)
	RegisterTools(s, eng)
	return s
}

// ServeStdio runs the MCP server over stdin/stdout (the transport used by
// MCP clients such as the dual-MCP setup in the v0.3 architecture).
func ServeStdio(eng *search.Engine) error {
	return server.ServeStdio(NewServer(eng))
}
