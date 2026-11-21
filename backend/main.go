package main

import (
  	// "github.com/gin-contrib/cors"
  	"github.com/gin-gonic/gin"
	// "database/sql"
	"net/http"
	// "github.com/joho/godotenv"
	// "fmt"
)

func main() {
	r := gin.Default()
	// r.Use(cors.Default())

	r.GET("/ping", func(c *gin.Context) {
    // Return JSON response
		c.JSON(http.StatusOK, gin.H{
			"message": "pong",
    	})
  	})

	//  r.GET("/api/guestbook", func(c *gin.Context) {
	// 	c.JSON(http.StatusOK, gin.H{
	// 		"messages": getEntries(),
	// 	})
	// })

	// Start server on port 8080 (default)
	// Server will listen on 0.0.0.0:8080 (localhost:8080 on Windows)
	r.Run()

}	