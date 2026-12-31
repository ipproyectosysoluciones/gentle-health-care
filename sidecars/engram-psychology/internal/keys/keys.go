// Package keys resolves the at-rest encryption key for the clinical store
// using the hybrid contract chosen for v0.3 Phase 1:
//
//   - Default (zero-friction local install): a 32-byte random key persisted
//     as a 0600 file inside DataDir.
//   - When a passphrase is configured: the key is derived with Argon2id and
//     the key file is neither used nor created.
//
// The passphrase path protects the data even if the disk is fully read by an
// attacker; the key-file path only guards against casual disk inspection.
package keys

import (
	"crypto/rand"
	"errors"
	"fmt"
	"os"
	"path/filepath"

	"golang.org/x/crypto/argon2"
)

// KeyLen is the AES-256 key length used by BadgerDB encryption.
const KeyLen = 32

// Argon2id parameters (RFC 9106 second recommended option).
const (
	argonTime    = 3
	argonMemory  = 64 * 1024 // 64 MiB
	argonThreads = 4
)

// Resolve returns the 32-byte encryption key given the data directory and an
// optional passphrase. See the package comment for the hybrid contract.
func Resolve(dataDir, passphrase string) ([]byte, error) {
	if passphrase != "" {
		return deriveFromPassphrase(dataDir, passphrase)
	}
	return loadOrCreateKeyFile(dataDir)
}

// keyFile is the on-disk, 0600 auto-generated key.
func keyFile(dataDir string) string { return filepath.Join(dataDir, "store.key") }

// saltFile stores the Argon2id salt for passphrase mode (salts are not secret).
func saltFile(dataDir string) string { return filepath.Join(dataDir, "store.salt") }

func loadOrCreateKeyFile(dataDir string) ([]byte, error) {
	path := keyFile(dataDir)
	if b, err := os.ReadFile(path); err == nil {
		if len(b) != KeyLen {
			return nil, fmt.Errorf("clave en %s tiene %d bytes, want %d", path, len(b), KeyLen)
		}
		return b, nil
	} else if !errors.Is(err, os.ErrNotExist) {
		return nil, fmt.Errorf("leyendo %s: %w", path, err)
	}

	key := make([]byte, KeyLen)
	if _, err := rand.Read(key); err != nil {
		return nil, fmt.Errorf("generando clave: %w", err)
	}
	if err := writePrivate(path, key); err != nil {
		return nil, err
	}
	return key, nil
}

func deriveFromPassphrase(dataDir, passphrase string) ([]byte, error) {
	salt, err := loadOrCreateSalt(dataDir)
	if err != nil {
		return nil, err
	}
	return argon2.IDKey([]byte(passphrase), salt, argonTime, argonMemory, argonThreads, KeyLen), nil
}

func loadOrCreateSalt(dataDir string) ([]byte, error) {
	path := saltFile(dataDir)
	if b, err := os.ReadFile(path); err == nil {
		if len(b) < 16 {
			return nil, fmt.Errorf("salt en %s demasiado corta", path)
		}
		return b, nil
	} else if !errors.Is(err, os.ErrNotExist) {
		return nil, fmt.Errorf("leyendo %s: %w", path, err)
	}

	salt := make([]byte, 16)
	if _, err := rand.Read(salt); err != nil {
		return nil, fmt.Errorf("generando salt: %w", err)
	}
	if err := writePrivate(path, salt); err != nil {
		return nil, err
	}
	return salt, nil
}

func writePrivate(path string, data []byte) error {
	if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
		return fmt.Errorf("creando %s: %w", filepath.Dir(path), err)
	}
	if err := os.WriteFile(path, data, 0o600); err != nil {
		return fmt.Errorf("escribiendo %s: %w", path, err)
	}
	return nil
}
