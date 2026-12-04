package main

import (
	"database/sql"
	"errors"
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)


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