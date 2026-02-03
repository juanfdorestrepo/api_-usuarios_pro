package main

import (
	"api_usuarios_pro/config"
	"api_usuarios_pro/internal/handlers"
	"log"
	"net/http"
)

// Middleware para CORS
func corsMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		next(w, r)
	}
}

func main() {
	err := config.InitDB()
	if err != nil {
		log.Fatal(err)
	}
	defer config.CloseDB()

	router := http.NewServeMux()

	// Servir archivos estáticos (landing page)
	router.Handle("/", http.FileServer(http.Dir("./static")))

	// Rutas de Autenticación
	router.HandleFunc("POST /api/register", corsMiddleware(handlers.Register))
	router.HandleFunc("POST /api/login", corsMiddleware(handlers.Login))

	// Rutas API
	router.HandleFunc("GET /usuarios", corsMiddleware(handlers.GetUsuarios))
	router.HandleFunc("POST /usuarios", corsMiddleware(handlers.CreateUsuario))

	log.Println("✓ Servidor iniciado en http://localhost:8080")
	err = http.ListenAndServe(":8080", router)
	if err != nil {
		log.Fatalf("Error al iniciar servidor: %v", err)
	}
}
