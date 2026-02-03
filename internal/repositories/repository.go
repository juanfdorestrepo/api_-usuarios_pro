package repositories

import (
	"api_usuarios_pro/config"
	"api_usuarios_pro/internal/models"
	"crypto/sha256"
	"database/sql"
	"fmt"
	"log"
)

// GetAll obtiene todos los usuarios de la base de datos
func GetAll() ([]models.Usuario, error) {
	usuarios := make([]models.Usuario, 0)

	rows, err := config.DB.Query("SELECT id, nombre, email, edad FROM usuarios")
	if err != nil {
		log.Printf("Error al consultar usuarios: %v", err)
		return usuarios, err
	}
	defer rows.Close()

	for rows.Next() {
		var usuario models.Usuario
		err := rows.Scan(&usuario.ID, &usuario.Nombre, &usuario.Email, &usuario.Edad)
		if err != nil {
			log.Printf("Error al escanear usuario: %v", err)
			continue
		}
		usuarios = append(usuarios, usuario)
	}

	if err = rows.Err(); err != nil {
		log.Printf("Error en las filas: %v", err)
		return nil, err
	}

	return usuarios, nil
}

// Create inserta un nuevo usuario en la base de datos
func Create(usuario *models.Usuario) error {
	result, err := config.DB.Exec(
		"INSERT INTO usuarios (nombre, email, edad) VALUES (?, ?, ?)",
		usuario.Nombre,
		usuario.Email,
		usuario.Edad,
	)
	if err != nil {
		log.Printf("Error al insertar usuario: %v", err)
		return err
	}

	id, err := result.LastInsertId()
	if err != nil {
		log.Printf("Error al obtener ID: %v", err)
		return err
	}

	usuario.ID = int(id)
	return nil
}

// Register crea un nuevo usuario con contraseña
func Register(nombre, email string, edad int, password string) (*models.Usuario, error) {
	// Verificar si el email ya existe
	var existingID int
	err := config.DB.QueryRow("SELECT id FROM usuarios_auth WHERE email = ?", email).Scan(&existingID)
	if err != nil && err != sql.ErrNoRows {
		return nil, err
	}
	if err == nil {
		return nil, fmt.Errorf("el email ya está registrado")
	}

	// Hashear contraseña
	hashedPassword := hashPassword(password)

	// Insertar usuario
	result, err := config.DB.Exec(
		"INSERT INTO usuarios_auth (nombre, email, edad, password) VALUES (?, ?, ?, ?)",
		nombre, email, edad, hashedPassword,
	)
	if err != nil {
		log.Printf("Error al registrar usuario: %v", err)
		return nil, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return nil, err
	}

	usuario := &models.Usuario{
		ID:     int(id),
		Nombre: nombre,
		Email:  email,
		Edad:   edad,
	}

	return usuario, nil
}

// Login valida credenciales y retorna el usuario
func Login(email, password string) (*models.Usuario, error) {
	var usuario models.Usuario
	var hashedPassword string

	err := config.DB.QueryRow(
		"SELECT id, nombre, email, edad, password FROM usuarios_auth WHERE email = ?",
		email,
	).Scan(&usuario.ID, &usuario.Nombre, &usuario.Email, &usuario.Edad, &hashedPassword)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("email o contraseña incorrectos")
		}
		return nil, err
	}

	// Verificar contraseña
	if !verifyPassword(hashedPassword, password) {
		return nil, fmt.Errorf("email o contraseña incorrectos")
	}

	return &usuario, nil
}

// Funciones auxiliares para contraseña
func hashPassword(password string) string {
	hash := sha256.Sum256([]byte(password))
	return fmt.Sprintf("%x", hash)
}

func verifyPassword(hashedPassword, password string) bool {
	return hashedPassword == hashPassword(password)
}
