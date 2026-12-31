package keys_test

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/keys"
)

func TestKeyFileCreatedWithPrivatePermsAndStable(t *testing.T) {
	dir := t.TempDir()

	k1, err := keys.Resolve(dir, "")
	if err != nil {
		t.Fatalf("resolve (creación): %v", err)
	}
	if len(k1) != 32 {
		t.Fatalf("len = %d, want 32", len(k1))
	}
	info, err := os.Stat(filepath.Join(dir, "store.key"))
	if err != nil {
		t.Fatalf("stat store.key: %v", err)
	}
	if perm := info.Mode().Perm(); perm != 0o600 {
		t.Fatalf("permisos store.key = %o, want 600", perm)
	}

	k2, err := keys.Resolve(dir, "")
	if err != nil {
		t.Fatalf("resolve (recarga): %v", err)
	}
	if string(k1) != string(k2) {
		t.Fatal("la clave cambió entre llamadas con el mismo DataDir")
	}
}

func TestPassphraseDerivationIsDeterministicAndDisablesKeyFile(t *testing.T) {
	dir := t.TempDir()

	a, err := keys.Resolve(dir, "frase-del-usuario")
	if err != nil {
		t.Fatalf("resolve passphrase: %v", err)
	}
	b, err := keys.Resolve(dir, "frase-del-usuario")
	if err != nil {
		t.Fatalf("resolve passphrase 2: %v", err)
	}
	if string(a) != string(b) {
		t.Fatal("Argon2id no fue determinista con la misma salt")
	}
	if len(a) != 32 {
		t.Fatalf("len = %d, want 32", len(a))
	}
	if _, err := os.Stat(filepath.Join(dir, "store.key")); !os.IsNotExist(err) {
		t.Fatal("el modo passphrase no debe crear store.key")
	}
	if _, err := os.Stat(filepath.Join(dir, "store.salt")); err != nil {
		t.Fatalf("salt persistida: %v", err)
	}

	// Distinta frase ⇒ distinta clave (misma salt persistida).
	c, err := keys.Resolve(dir, "otra-frase")
	if err != nil {
		t.Fatalf("resolve otra passphrase: %v", err)
	}
	if string(a) == string(c) {
		t.Fatal("frases distintas produjeron la misma clave")
	}
}

func TestPassphraseOverridesExistingKeyFile(t *testing.T) {
	dir := t.TempDir()
	kf, _ := keys.Resolve(dir, "") // crea store.key
	kp, err := keys.Resolve(dir, "frase")
	if err != nil {
		t.Fatalf("resolve: %v", err)
	}
	if string(kf) == string(kp) {
		t.Fatal("la passphrase debe ignorar el key file existente")
	}
}
