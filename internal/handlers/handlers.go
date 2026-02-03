package handlers

import (
	"api_usuarios_pro/internal/models"
	"api_usuarios_pro/internal/repositories"
	"encoding/json"
	"net/http"
)

// GetUsuarios retorna todos los usuarios
func GetUsuarios(w http.ResponseWriter, r *http.Request) {
	usuarios, err := repositories.GetAll()
	if err != nil {
		http.Error(w, "Error al obtener usuarios", http.StatusInternalServerError)
		return
	}

	// Si no hay usuarios, devolver un array vacío en lugar de null
	if usuarios == nil {
		usuarios = []models.Usuario{}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(usuarios)
}

// CreateUsuario crea un nuevo usuario
func CreateUsuario(w http.ResponseWriter, r *http.Request) {
	var usuario models.Usuario

	err := json.NewDecoder(r.Body).Decode(&usuario)
	if err != nil {
		http.Error(w, "Datos inválidos", http.StatusBadRequest)
		return
	}

	err = repositories.Create(&usuario)
	if err != nil {
		http.Error(w, "Error al crear usuario", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(usuario)
}
