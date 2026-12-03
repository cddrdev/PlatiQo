import React, { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { listUsers, updateUser, deleteUser, cambiarPermisoCamarero } from "../../services/adminService";
import EditUserModal from "./EditUserModal";
import DeleteConfirmModal from "./DeleteConfirmModal";
import styles from "./Admin.module.css";
import { AiOutlineEdit } from 'react-icons/ai';

export default function UsersPanel() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [camareroPendiente, setCamareroPendiente] = useState(null);
  const [errorCamarero, setErrorCamarero] = useState(null);

  useEffect(() => {
    listUsers(token)
      .then(setUsers)
      .catch((err) => setError(err.message));
  }, [token]);

  const onSave = async (data) => {
    const updated = await updateUser(token, data.id, data);
    setUsers((u) => u.map((x) => (x.id === updated.id ? { ...x, ...updated } : x)));
    setEditUser(null);
  };

  const onDelete = async (id) => {
    await deleteUser(token, id);
    setUsers((u) => u.filter((x) => x.id !== id));
    setDeleteId(null);
  };

  const cambiarCamarero = async (usuario) => {
    setCamareroPendiente(usuario.id);
    setErrorCamarero(null);
    try {
      const actualizado = await cambiarPermisoCamarero(token, usuario.id, !usuario.es_waiter);
      setUsers((lista) => lista.map((item) => item.id === actualizado.id ? { ...item, ...actualizado } : item));
    } catch (err) {
      setErrorCamarero(err.message);
    } finally {
      setCamareroPendiente(null);
    }
  };

  if (error) return <p className={styles.error}>{error}</p>;

  const filtered = users.filter(
    (u) =>
      u.nombre.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const start = (page - 1) * itemsPerPage;
  const paginated = filtered.slice(start, start + itemsPerPage);

  return (
    <div className={styles.panel}>
      <div className={styles["panel-header"]}>
        <h2 className={styles.title}>Usuarios</h2>
        <input
          className={styles.search}
          type="text"
          placeholder="Buscar usuarios..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>
      {errorCamarero && <p role="alert" className={styles.error}>{errorCamarero}</p>}
      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Email</th>
            <th>Camarero</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {paginated.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.nombre}</td>
              <td>{u.email}</td>
              <td>
                <button
                  type="button"
                  className={styles.btn}
                  aria-label={`Acceso de camarero de ${u.nombre}`}
                  aria-pressed={Boolean(u.es_waiter)}
                  disabled={camareroPendiente !== null}
                  onClick={() => cambiarCamarero(u)}
                >
                  {u.es_waiter ? "Activo" : "Inactivo"}
                </button>
              </td>
              <td>
                <div className={styles.actions}>
                  <button
                    className={`${styles.btn} ${styles.edit}`}
                    onClick={() => setEditUser(u)}
                  >
                    <AiOutlineEdit size={20} />
                  </button>
                  <button
                    className={`${styles.btn} ${styles.delete}`}
                    onClick={() => setDeleteId(u.id)}
                  >
                    [X]
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.pagination}>
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => p - 1)}
          className={styles.btn}
        >
          Prev
        </button>
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i + 1}
            className={`${styles.btn} ${page === i + 1 ? styles.active : ""}`}
            onClick={() => setPage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
        <button
          disabled={page === totalPages}
          onClick={() => setPage((p) => p + 1)}
          className={styles.btn}
        >
          Next
        </button>
      </div>
      {editUser && (
        <EditUserModal
          user={editUser}
          onClose={() => setEditUser(null)}
          onSave={onSave}
        />
      )}
      {deleteId != null && (
        <DeleteConfirmModal
          isOpen
          message="¿Eliminar usuario?"
          onConfirm={() => onDelete(deleteId)}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
