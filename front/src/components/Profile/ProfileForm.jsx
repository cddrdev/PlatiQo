import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import FormField from "./FormField";
import Button from "./Button";
import styles from "./ProfileForm.module.css";

const INITIAL_ERRORS = {};

export default function ProfileForm({ initialData, onCancel, onSaved }) {
  const { updateProfile } = useAuth();
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre?.trim()) {
      newErrors.nombre = "El nombre es obligatorio";
    }

    if (formData.telefono && !/^\+?[\d\s-()]+$/.test(formData.telefono)) {
      newErrors.telefono = "Formato de teléfono inválido";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors(INITIAL_ERRORS);

    try {
      await updateProfile(formData);
      onSaved();
    } catch (error) {
      setErrors({
        general: error.message || "Error al guardar los cambios",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {errors.general && (
        <div className={styles.generalError} role="alert">
          {errors.general}
        </div>
      )}

      <div className={styles.formFields}>
        <FormField
          label="Nombre completo"
          name="nombre"
          value={formData.nombre}
          onChange={handleInputChange}
          error={errors.nombre}
          required
          autoComplete="name"
        />

        <FormField
          label="Teléfono"
          name="telefono"
          type="tel"
          value={formData.telefono}
          onChange={handleInputChange}
          error={errors.telefono}
          autoComplete="tel"
          placeholder="Ej: +34 666 123 456"
        />

        <FormField
          label="Dirección"
          name="direccion"
          value={formData.direccion}
          onChange={handleInputChange}
          error={errors.direccion}
          autoComplete="address-line1"
          placeholder="Calle, número, ciudad..."
        />
      </div>

      <div className={styles.formActions}>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          loading={isSubmitting}
        >
          {isSubmitting ? "Guardando..." : "Guardar Cambios"}
        </Button>

        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
