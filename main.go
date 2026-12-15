package main

import (
	"embed"
	"io/fs"
	"log/slog"
	"net/http"
	"os"
)

//go:embed web
var content embed.FS

func main() {
	site, err := fs.Sub(content, "web")
	if err != nil {
		slog.Error("embed", "err", err)
		os.Exit(1)
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	mux := http.NewServeMux()
	mux.Handle("GET /", http.FileServerFS(site))

	slog.Info("Go Evolved running", "url", "http://localhost:"+port)
	if err := http.ListenAndServe(":"+port, mux); err != nil {
		slog.Error("server", "err", err)
		os.Exit(1)
	}
}
