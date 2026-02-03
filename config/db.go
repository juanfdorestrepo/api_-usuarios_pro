package config

import (
	"database/sql"
	"log"

	_ "modernc.org/sqlite"
)

var DB *sql.DB

// InitDB inicializa la conexión a la base de datos SQLite
func InitDB() error {
	// Crear o abrir la BD SQLite
	db, err := sql.Open("sqlite", "file:usuarios.db?cache=shared&mode=rwc")
	if err != nil {
		log.Fatalf("Error al abrir la base de datos: %v", err)
		return err
	}

	// Verificar la conexión
	err = db.Ping()
	if err != nil {
		log.Fatalf("Error al conectar a la base de datos: %v", err)
		return err
	}

	DB = db

	// Crear las tablas si no existen
	err = createTables()
	if err != nil {
		log.Fatalf("Error al crear tablas: %v", err)
		return err
	}

	log.Println("✓ Conexión a la base de datos SQLite establecida correctamente")
	return nil
}

// createTables crea las tablas necesarias si no existen
func createTables() error {
	// Tabla de usuarios
	usuariosTable := `
	CREATE TABLE IF NOT EXISTS usuarios (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		nombre TEXT NOT NULL,
		email TEXT NOT NULL,
		edad INTEGER NOT NULL
	);
	`

	_, err := DB.Exec(usuariosTable)
	if err != nil {
		return err
	}

	// Tabla de usuarios con autenticación
	usuariosAuthTable := `
	CREATE TABLE IF NOT EXISTS usuarios_auth (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		nombre TEXT NOT NULL,
		email TEXT NOT NULL UNIQUE,
		edad INTEGER NOT NULL,
		password TEXT NOT NULL,
		fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
	);
	`

	_, err = DB.Exec(usuariosAuthTable)
	if err != nil {
		return err
	}

	log.Println("✓ Tablas verificadas/creadas correctamente")
	return nil
}

// CloseDB cierra la conexión a la base de datos
func CloseDB() error {
	if DB != nil {
		return DB.Close()
	}
	return nil
}
