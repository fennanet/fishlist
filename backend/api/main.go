package main

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/base64"
	"log"
	"net/http"
	"os"
	"strings"
	"time"
	"errors"
	"encoding/json"

	"github.com/gin-gonic/gin"
	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/joho/godotenv"
	"golang.org/x/crypto/bcrypt"
	"github.com/gin-contrib/cors"
)

const (
	sessionCookie = "session"
	sessionTTL    = 90 * 24 * time.Hour
)


//constant login time
var dummyHash, _ = bcrypt.GenerateFromPassword([]byte("meloentje123"), bcrypt.DefaultCost)

func main() {
	gin.SetMode(gin.ReleaseMode)
	godotenv.Load()

	db := connectDB()

	defer db.Close()
 
	db.Exec(`delete from sessions where expires_at < now()`)
 
	secure := os.Getenv("COOKIE_SECURE") != "false"
 
	r := gin.Default()

	r.Use(cors.Default())
 
	r.GET("/ping", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"message": "pong"})
	})
 
	// public
	r.GET("/api/auth/invite/:token", inviteInfoHandler(db))
	r.POST("/api/auth/join", joinHandler(db, secure))
	r.POST("/api/auth/login", loginHandler(db, secure))
 
	// everything below requires a valid session
	api := r.Group("/api", requireAuth(db))
	api.GET("/me", meHandler(db))
	api.POST("/auth/logout", logoutHandler(db, secure))
	api.POST("/wishlist/post", alterWishlist(db))
	api.GET("/wishlist/get", getWishlist(db))
	api.GET("/my-assignment", myAssignmentHandler(db)) 
	api.GET("/my-assignment/wishlist", assigneeWishlistHandler(db))
 
	r.Run(":8010")
}
 
func connectDB() *sql.DB {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		log.Fatal("DATABASE_URL is not set")
	}
 
	db, err := sql.Open("pgx", dsn)
	if err != nil {
		log.Fatal(err)
	}
 
	db.SetMaxOpenConns(10)
	db.SetMaxIdleConns(5)
	db.SetConnMaxLifetime(30 * time.Minute)
 
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := db.PingContext(ctx); err != nil {
		log.Fatalf("cannot reach database: %v", err)
	}
	log.Println("connected")
	return db
}
 
func randomID() string {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		panic(err)
	}
	return base64.RawURLEncoding.EncodeToString(b)
}
 
func setSessionCookie(c *gin.Context, value string, maxAge int, secure bool) {
	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie(sessionCookie, value, maxAge, "/", "", secure, true)
}
 
//session
func startSession(c *gin.Context, db *sql.DB, userID int64, secure bool) bool {
	sid := randomID()
	_, err := db.ExecContext(c.Request.Context(),
		`insert into sessions (id, user_id, expires_at) values ($1, $2, $3)`,
		sid, userID, time.Now().Add(sessionTTL))
	if err != nil {
		log.Println("create session:", err)
		c.Status(http.StatusInternalServerError)
		return false
	}
	setSessionCookie(c, sid, int(sessionTTL.Seconds()), secure)
	return true
}

//invite name
func inviteInfoHandler(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var name string
		err := db.QueryRowContext(c.Request.Context(),
			`select name from users where invite_token = $1`, c.Param("token")).Scan(&name)
		if err != nil {
			c.Status(http.StatusNotFound)
			return
		}
		c.JSON(http.StatusOK, gin.H{"name": name})
	}
}

//sign up
func joinHandler(db *sql.DB, secure bool) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req struct {
			Token    string `json:"token"`
			Password string `json:"password"`
		}
		if err := c.ShouldBindJSON(&req); err != nil || req.Token == "" {
			c.Status(http.StatusBadRequest)
			return
		}
		if len(req.Password) < 8 || len(req.Password) > 72 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "password must be 8-72 characters"})
			return
		}
 
		hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
		if err != nil {
			c.Status(http.StatusInternalServerError)
			return
		}
 
		var userID int64
		err = db.QueryRowContext(c.Request.Context(),
			`update users set password_hash = $2, invite_token = null
			 where invite_token = $1 returning id`,
			req.Token, string(hash)).Scan(&userID)
		if errors.Is(err, sql.ErrNoRows) {
			c.Status(http.StatusUnauthorized)
			return
		}
		if err != nil {
			log.Println("join:", err)
			c.Status(http.StatusInternalServerError)
			return
		}
 
		if startSession(c, db, userID, secure) {
			c.Status(http.StatusNoContent)
		}
	}
}
 
//login
func loginHandler(db *sql.DB, secure bool) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req struct {
			Name     string `json:"name"`
			Password string `json:"password"`
		}
		if err := c.ShouldBindJSON(&req); err != nil {
			c.Status(http.StatusBadRequest)
			return
		}
 
		var userID int64
		var hash string
		err := db.QueryRowContext(c.Request.Context(),
			`select id, password_hash from users
			 where lower(name) = lower($1) and password_hash is not null`,
			strings.TrimSpace(req.Name)).Scan(&userID, &hash)
		if err != nil {
			bcrypt.CompareHashAndPassword(dummyHash, []byte(req.Password))
			c.Status(http.StatusUnauthorized)
			return
		}
		if bcrypt.CompareHashAndPassword([]byte(hash), []byte(req.Password)) != nil {
			c.Status(http.StatusUnauthorized)
			return
		}
 
		if startSession(c, db, userID, secure) {
			c.Status(http.StatusNoContent)
		}
	}
}
 
func requireAuth(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		sid, err := c.Cookie(sessionCookie)
		if err != nil {
			c.AbortWithStatus(http.StatusUnauthorized)
			return
		}
 
		var userID int64
		err = db.QueryRowContext(c.Request.Context(),
			`select user_id from sessions where id = $1 and expires_at > now()`,
			sid).Scan(&userID)
		if err != nil {
			c.AbortWithStatus(http.StatusUnauthorized)
			return
		}
 
		c.Set("userID", userID)
		c.Next()
	}
}
 
// GET /api/me
func meHandler(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID := c.GetInt64("userID")
 
		var name string
		var isAdmin bool
		err := db.QueryRowContext(c.Request.Context(),
			`select name, is_admin from users where id = $1`, userID).Scan(&name, &isAdmin)
		if err != nil {
			c.Status(http.StatusInternalServerError)
			return
		}
		c.JSON(http.StatusOK, gin.H{"id": userID, "name": name, "isAdmin": isAdmin})
	}
}
 
// POST /api/auth/logout
func logoutHandler(db *sql.DB, secure bool) gin.HandlerFunc {
	return func(c *gin.Context) {
		if sid, err := c.Cookie(sessionCookie); err == nil {
			db.ExecContext(c.Request.Context(), `delete from sessions where id = $1`, sid)
		}
		setSessionCookie(c, "", -1, secure)
		c.Status(http.StatusNoContent)
	}
}


//fill in whishlist
func alterWishlist(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID := c.GetInt64("userID")

		var entries []string
		if err := c.ShouldBindJSON(&entries); err != nil {
			c.Status(http.StatusBadRequest)
			return
		}

		data, err := json.Marshal(entries)
		if err != nil {
			c.Status(http.StatusBadRequest)
			return
		}

		_, err = db.ExecContext(c.Request.Context(),
			`insert into wishlists (id, list) values ($1, $2)
			 on conflict (id) do update set list = excluded.list`,
			userID, string(data))
		if err != nil {
			log.Println("wishlist upsert:", err)
			c.Status(http.StatusInternalServerError)
			return
		}

		c.Status(http.StatusNoContent)
	}
}


//get wishlist( for altering afterwards )
func getWishlist(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID := c.GetInt64("userID")

		var data string
		err := db.QueryRowContext(c.Request.Context(),
			`select list from wishlists where id = $1`, userID).Scan(&data)
		if errors.Is(err, sql.ErrNoRows) {
			c.JSON(http.StatusOK, []string{})
			return
		}
		if err != nil {
			log.Println("wishlist get:", err)
			c.Status(http.StatusInternalServerError)
			return
		}

		var entries []string
		if err := json.Unmarshal([]byte(data), &entries); err != nil {
			log.Println("wishlist unmarshal:", err)
			c.Status(http.StatusInternalServerError)
			return
		}

		c.JSON(http.StatusOK, entries)
	}
}

func myAssignmentHandler(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var id int64
		var name string
		err := db.QueryRowContext(c.Request.Context(),
			`select u.id, u.name
			 from assignments a
			 join users u on u.id = a.receiver_id
			 where a.year = $1 and a.giver_id = $2`,
			time.Now().Year(), c.GetInt64("userID")).Scan(&id, &name)
		if errors.Is(err, sql.ErrNoRows) {
			c.Status(http.StatusNotFound)
			return
		}
		if err != nil {
			log.Println("my-assignment:", err)
			c.Status(http.StatusInternalServerError)
			return
		}
		c.JSON(http.StatusOK, gin.H{"id": id, "name": name})
	}
}

func assigneeWishlistHandler(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var name, data string
		err := db.QueryRowContext(c.Request.Context(),
			`select u.name, coalesce(w.list::text, '[]')
			 from assignments a
			 join users u on u.id = a.receiver_id
			 left join wishlists w on w.id = a.receiver_id
			 where a.year = $1 and a.giver_id = $2`,
			time.Now().Year(), c.GetInt64("userID")).Scan(&name, &data)
		if errors.Is(err, sql.ErrNoRows) {
			c.Status(http.StatusNotFound)
			return
		}
		if err != nil {
			log.Println("assignee wishlist:", err)
			c.Status(http.StatusInternalServerError)
			return
		}
 
		var entries []string
		if err := json.Unmarshal([]byte(data), &entries); err != nil {
			log.Println("assignee wishlist unmarshal:", err)
			c.Status(http.StatusInternalServerError)
			return
		}
		c.JSON(http.StatusOK, gin.H{"name": name, "wishlist": entries})
	}
}