//	go run ./cmd/draw            
//	go run ./cmd/draw -commit    
//	go run ./cmd/draw -reset     

package main

import (
	"bufio"
	"context"
	"database/sql"
	"errors"
	"flag"
	"fmt"
	"log"
	"math/rand/v2"
	"os"
	"strings"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/joho/godotenv"
)

type Person struct {
	ID        int64
	Name      string
	Household string
}

func allowed(giver, receiver Person, forbidden map[[2]int64]bool) bool {
	if giver.ID == receiver.ID {
		return false
	}
	if giver.Household != "" && giver.Household == receiver.Household {
		return false
	}
	return !forbidden[[2]int64{giver.ID, receiver.ID}]
}

func drawNames(people []Person, forbidden map[[2]int64]bool) (map[int64]int64, error) {
	n := len(people)
	if n < 2 {
		return nil, errors.New("need at least 2 participants")
	}

	order := make([]Person, n)
	copy(order, people)

	for attempt := 0; attempt < 20000; attempt++ {
		rand.Shuffle(n, func(i, j int) { order[i], order[j] = order[j], order[i] })

		result := make(map[int64]int64, n)
		ok := true
		for i := 0; i < n; i++ {
			giver, receiver := order[i], order[(i+1)%n]
			if !allowed(giver, receiver, forbidden) {
				ok = false
				break
			}
			result[giver.ID] = receiver.ID
		}
		if ok {
			return result, nil
		}
	}
	return nil, errors.New("no valid draw found; the household / last-year rules may be impossible to satisfy")
}

func loadPeople(ctx context.Context, db *sql.DB) ([]Person, error) {
	rows, err := db.QueryContext(ctx,
		`select id, name, coalesce(household, '') from users where participating order by name`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var people []Person
	for rows.Next() {
		var p Person
		if err := rows.Scan(&p.ID, &p.Name, &p.Household); err != nil {
			return nil, err
		}
		people = append(people, p)
	}
	return people, rows.Err()
}

func loadForbidden(ctx context.Context, db *sql.DB, year int) (map[[2]int64]bool, error) {
	rows, err := db.QueryContext(ctx,
		`select giver_id, receiver_id from assignments where year = $1`, year)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	forbidden := map[[2]int64]bool{}
	for rows.Next() {
		var g, r int64
		if err := rows.Scan(&g, &r); err != nil {
			return nil, err
		}
		forbidden[[2]int64{g, r}] = true
	}
	return forbidden, rows.Err()
}

func main() {
	year := flag.Int("year", time.Now().Year(), "year to draw for")
	commit := flag.Bool("commit", false, "save the draw (without this it is only a dry run)")
	reset := flag.Bool("reset", false, "delete the draw for this year")
	show := flag.Bool("show", false, "print who draws whom (spoils the surprise)")
	flag.Parse()

	godotenv.Load()
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		log.Fatal("DATABASE_URL is not set (run from backend/ so .env is found)")
	}

	db, err := sql.Open("pgx", dsn)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	if err := db.PingContext(ctx); err != nil {
		log.Fatalf("cannot reach database: %v", err)
	}

	if *reset {
		fmt.Printf("This deletes the %d draw. Type 'yes' to continue: ", *year)
		line, _ := bufio.NewReader(os.Stdin).ReadString('\n')
		if strings.TrimSpace(line) != "yes" {
			fmt.Println("cancelled")
			return
		}
		res, err := db.ExecContext(ctx, `delete from assignments where year = $1`, *year)
		if err != nil {
			log.Fatal(err)
		}
		n, _ := res.RowsAffected()
		fmt.Printf("deleted %d assignments for %d\n", n, *year)
		return
	}

	var already bool
	err = db.QueryRowContext(ctx,
		`select exists(select 1 from assignments where year = $1)`, *year).Scan(&already)
	if err != nil {
		log.Fatal(err)
	}
	if already {
		log.Fatalf("a draw for %d already exists. Run with -reset first if you really want to redo it.", *year)
	}

	people, err := loadPeople(ctx, db)
	if err != nil {
		log.Fatal(err)
	}
	names := make([]string, len(people))
	nameOf := map[int64]string{}
	for i, p := range people {
		names[i] = p.Name
		nameOf[p.ID] = p.Name
	}
	fmt.Printf("%d participants: %s\n", len(people), strings.Join(names, ", "))

	forbidden, err := loadForbidden(ctx, db, *year-1)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Printf("%d pairs from %d will be avoided\n", len(forbidden), *year-1)

	result, err := drawNames(people, forbidden)
	if err != nil {
		log.Fatal(err)
	}

	if *show {
		for giver, receiver := range result {
			fmt.Printf("%s -> %s\n", nameOf[giver], nameOf[receiver])
		}
	}

	if !*commit {
		fmt.Println("dry run OK: a valid draw exists. Nothing was saved.")
		fmt.Println("Run again with -commit to draw for real (the real draw will be a new random shuffle).")
		return
	}

	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		log.Fatal(err)
	}
	defer tx.Rollback()

	for giver, receiver := range result {
		_, err := tx.ExecContext(ctx,
			`insert into assignments (year, giver_id, receiver_id) values ($1, $2, $3)`,
			*year, giver, receiver)
		if err != nil {
			log.Fatalf("saving failed, nothing was written: %v", err)
		}
	}
	if err := tx.Commit(); err != nil {
		log.Fatal(err)
	}
	fmt.Printf("saved %d assignments for %d. Everyone can now see their name in the app.\n", len(result), *year)
}