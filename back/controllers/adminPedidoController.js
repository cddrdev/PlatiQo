const {
    listarTodosPedidos,
    listarPlatosPorPedido
} = require('../services/pedidoService');

async function getAllPedidos(req, res, next) {
    try {
        const pedidos = await listarTodosPedidos();
        res.json(pedidos);
    } catch (err) {
        next(err);
    }
}

async function getPedidoPlatosAdmin(req, res, next) {
    try {
        const { id } = req.params;
        const platos = await listarPlatosPorPedido(id);
        res.json(platos);
    } catch (err) {
        next(err);
    }
}

module.exports = { getAllPedidos, getPedidoPlatosAdmin };
