package models

type Usuario struct {
	ID    int    `json:"id"`
	Nombre string `json:"nombre"`
	Email  string `json:"email"`
	Edad   int    `json:"edad"`
}

type RegistroRequest struct {
	Nombre   string `json:"nombre"`
	Email    string `json:"email"`
	Edad     int    `json:"edad"`
	Password string `json:"password"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type AuthResponse struct {
	Token  string  `json:"token"`
	Usuario Usuario `json:"usuario"`
	Error  string  `json:"error,omitempty"`
}
