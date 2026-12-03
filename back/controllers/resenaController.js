const { getAllResenas, createResena, updateResena, deleteResena } = require('../services/resenaService');

async function listResenas(req, res, next) {
    try {
        const resenas = await getAllResenas();
        res.json(resenas);
    } catch (err) {
        next(err);
    }
}

async function addResena(req, res, next) {
    try {
        const usuario_id = req.user.id || req.user.usuario_id;
        const { puntuacion, comentario } = req.body;

        const nueva = await createResena({ usuario_id, puntuacion, comentario });
        res.status(201).json(nueva);
    } catch (err) {
        next(err);
    }
}

async function editResena(req, res, next) {
    try {
        const updated = await updateResena(req.params.id, req.body);
        res.json(updated);
    } catch (err) {
        next(err);
    }
}

async function removeResena(req, res, next) {
    try {
        await deleteResena(req.params.id);
        res.status(204).end();
    } catch (err) {
        next(err);
    }
}

module.exports = {
    listResenas,
    addResena,
    editResena,
    removeResena
};
