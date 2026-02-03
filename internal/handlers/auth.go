package handlers

import (
	"api_usuarios_pro/internal/models"
	"api_usuarios_pro/internal/repositories"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"net/http"
)

// Register maneja la creación de nuevas cuentas
func Register(w http.ResponseWriter, r *http.Request) {
	var req models.RegistroRequest

	err := json.NewDecoder(r.Body).Decode(&req)
	if err != nil {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{
			"error": "Datos inválidos",
		})
		return
	}

	// Validaciones
	if req.Nombre == "" || req.Email == "" || req.Edad == 0 || req.Password == "" {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{
			"error": "Todos los campos son requeridos",
		})
		return
	}

	if req.Edad < 1 || req.Edad > 150 {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{
			"error": "Edad inválida",
		})
		return
	}

	if len(req.Password) < 6 {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{
			"error": "La contraseña debe tener al menos 6 caracteres",
		})
		return
	}

	// Registrar usuario
	usuario, err := repositories.Register(req.Nombre, req.Email, req.Edad, req.Password)
	if err != nil {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{
			"error": err.Error(),
		})
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(usuario)
}

// Login valida credenciales y retorna un token
func Login(w http.ResponseWriter, r *http.Request) {
	var req models.LoginRequest

	err := json.NewDecoder(r.Body).Decode(&req)
	if err != nil {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{
			"error": "Datos inválidos",
		})
		return
	}

	// Validaciones
	if req.Email == "" || req.Password == "" {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{
			"error": "Email y contraseña son requeridos",
		})
		return
	}

	// Validar credenciales
	usuario, err := repositories.Login(req.Email, req.Password)
	if err != nil {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]string{
			"error": err.Error(),
		})
		return
	}

	// Generar token simple
	token := generateToken()

	response := models.AuthResponse{
		Token:   token,
		Usuario: *usuario,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}

// generateToken crea un token aleatorio simple
func generateToken() string {
	b := make([]byte, 16)
	rand.Read(b)
	return hex.EncodeToString(b)
}
