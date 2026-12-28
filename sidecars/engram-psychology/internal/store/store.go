// Package store provides the encrypted at-rest key-value store for clinical
// records: BadgerDB with AES-256-GCM using the key resolved by internal/keys
// (hybrid contract: auto key file 0600, or Argon2id passphrase).
package store

import (
	"fmt"

	badger "github.com/dgraph-io/badger/v4"
)

// Store wraps an encrypted BadgerDB instance.
type Store struct {
	db *badger.DB
}

// Open opens (or creates) the encrypted store at dir with a 32-byte key.
func Open(dir string, key []byte) (*Store, error) {
	if len(key) != 32 {
		return nil, fmt.Errorf("clave de %d bytes, want 32", len(key))
	}
	opts := badger.DefaultOptions(dir).
		WithEncryptionKey(key).
		WithIndexCacheSize(64 << 20). // 64 MiB para índices en memoria
		WithLogger(nil)               // sin log ruidoso de badger en stderr
	db, err := badger.Open(opts)
	if err != nil {
		return nil, fmt.Errorf("abriendo badger en %s: %w", dir, err)
	}
	return &Store{db: db}, nil
}

// Put stores value bytes under id (overwrites).
func (s *Store) Put(id string, value []byte) error {
	return s.db.Update(func(txn *badger.Txn) error {
		return txn.Set([]byte(id), value)
	})
}

// Get returns the stored value for id.
func (s *Store) Get(id string) ([]byte, error) {
	var out []byte
	err := s.db.View(func(txn *badger.Txn) error {
		item, err := txn.Get([]byte(id))
		if err != nil {
			return err
		}
		out, err = item.ValueCopy(nil)
		return err
	})
	if err != nil {
		return nil, err
	}
	return out, nil
}

// Has reports whether id exists.
func (s *Store) Has(id string) (bool, error) {
	err := s.db.View(func(txn *badger.Txn) error {
		_, err := txn.Get([]byte(id))
		return err
	})
	if err == badger.ErrKeyNotFound {
		return false, nil
	}
	return err == nil, err
}

// Delete removes id; reports whether it existed.
func (s *Store) Delete(id string) (bool, error) {
	existed, err := s.Has(id)
	if err != nil || !existed {
		return existed, err
	}
	return true, s.db.Update(func(txn *badger.Txn) error {
		return txn.Delete([]byte(id))
	})
}

// List iterates keys (and values via callback) in key order. A nil fn skips
// value copies. Useful for exports and future /patterns windows.
func (s *Store) List(fn func(id string, value []byte) error) error {
	return s.db.View(func(txn *badger.Txn) error {
		opts := badger.DefaultIteratorOptions
		it := txn.NewIterator(opts)
		defer it.Close()
		for it.Rewind(); it.Valid(); it.Next() {
			item := it.Item()
			val, err := item.ValueCopy(nil)
			if err != nil {
				return err
			}
			if err := fn(string(item.KeyCopy(nil)), val); err != nil {
				return err
			}
		}
		return nil
	})
}

// Count returns the number of stored records.
func (s *Store) Count() (int, error) {
	n := 0
	err := s.db.View(func(txn *badger.Txn) error {
		opts := badger.DefaultIteratorOptions
		opts.PrefetchValues = false // solo claves
		it := txn.NewIterator(opts)
		defer it.Close()
		for it.Rewind(); it.Valid(); it.Next() {
			n++
		}
		return nil
	})
	return n, err
}

// Close flushes and closes the encrypted store.
func (s *Store) Close() error { return s.db.Close() }
