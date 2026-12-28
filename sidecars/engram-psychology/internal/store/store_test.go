package store_test

import (
	"path/filepath"
	"testing"

	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/keys"
	"github.com/ipproyectosysoluciones/gentle-health-care/sidecars/engram-psychology/internal/store"
)

func openStore(t *testing.T, dir string) *store.Store {
	t.Helper()
	key, err := keys.Resolve(dir, "") // keyfile 0600 por defecto
	if err != nil {
		t.Fatalf("keys.Resolve: %v", err)
	}
	s, err := store.Open(filepath.Join(dir, "badger"), key)
	if err != nil {
		t.Fatalf("store.Open: %v", err)
	}
	t.Cleanup(func() { _ = s.Close() })
	return s
}

func TestStoreRoundTripAndOverwrite(t *testing.T) {
	s := openStore(t, t.TempDir())
	if err := s.Put("reg:1", []byte(`{"nivel":8}`)); err != nil {
		t.Fatalf("put: %v", err)
	}
	got, err := s.Get("reg:1")
	if err != nil {
		t.Fatalf("get: %v", err)
	}
	if string(got) != `{"nivel":8}` {
		t.Fatalf("get = %s", got)
	}
	if err := s.Put("reg:1", []byte(`{"nivel":5}`)); err != nil {
		t.Fatalf("overwrite: %v", err)
	}
	got, _ = s.Get("reg:1")
	if string(got) != `{"nivel":5}` {
		t.Fatalf("overwrite no aplicó: %s", got)
	}
}

func TestStoreHasDeleteCountList(t *testing.T) {
	s := openStore(t, t.TempDir())
	for _, id := range []string{"ejer:a", "ejer:b", "fich:c"} {
		if err := s.Put(id, []byte(id)); err != nil {
			t.Fatalf("put %s: %v", id, err)
		}
	}
	if ok, _ := s.Has("ejer:a"); !ok {
		t.Fatal("has(ejer:a) = false")
	}
	if n, _ := s.Count(); n != 3 {
		t.Fatalf("count = %d, want 3", n)
	}
	var ids []string
	if err := s.List(func(id string, _ []byte) error {
		ids = append(ids, id)
		return nil
	}); err != nil {
		t.Fatalf("list: %v", err)
	}
	if len(ids) != 3 || ids[0] != "ejer:a" || ids[2] != "fich:c" {
		t.Fatalf("list = %v, want ordenada [ejer:a ejer:b fich:c]", ids)
	}
	ok, err := s.Delete("ejer:b")
	if err != nil || !ok {
		t.Fatalf("delete = %v err = %v", ok, err)
	}
	if ok, _ := s.Delete("ejer:b"); ok {
		t.Fatal("segunda delete = true")
	}
}

func TestStoreWrongKeyFailsClosed(t *testing.T) {
	dir := t.TempDir()
	s := openStore(t, dir)
	if err := s.Put("sec", []byte("datos-clinicos")); err != nil {
		t.Fatalf("put: %v", err)
	}
	if err := s.Close(); err != nil {
		t.Fatalf("close: %v", err)
	}

	// Reabrir con una clave DISTINTA no debe leer datos (cifrado real).
	other := make([]byte, 32)
	for i := range other {
		other[i] = 7
	}
	_, err := store.Open(filepath.Join(dir, "badger"), other)
	if err == nil {
		s2, _ := store.Open(filepath.Join(dir, "badger"), other)
		defer s2.Close()
		t.Fatal("badger abrió con clave incorrecta: el cifrado no protege")
	}
}

func TestStoreRejectsBadKeyLength(t *testing.T) {
	if _, err := store.Open(filepath.Join(t.TempDir(), "b"), make([]byte, 16)); err == nil {
		t.Fatal("clave de 16 bytes debe rechazarse")
	}
}
