import { UsuarioService } from "../services/serviceUsuarios.js";
import logger from "../utils/logger.js";

export class UsuarioController {
  constructor({ usuarioService = new UsuarioService() } = {}) {
    this.usuarioService = usuarioService;
  }

  obtenerTodos = async (req, res, next) => {
    try {
      const usuarios = await this.usuarioService.obtenerTodos();
      return res.status(200).json(usuarios);
    } catch (error) {
      return next(error);
    }
  }

  obtenerPorId = async (req, res, next) => {
    try {
      const usuario = await this.usuarioService.obtenerPorId(req.params.id);
      return res.status(200).json(usuario);
    } catch (error) {
      if (error.message.includes("no encontrado")) return res.status(404).json({ error: error.message });
      return next(error);
    }
  }

  crearUsuario = async (req, res, next) => {
    try {
      const usuario = await this.usuarioService.crearUsuario(req.body);
      return res.status(201).json(usuario);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  activar = async (req, res, next) => {
    try {
      await this.usuarioService.activarUsuario(req.params.id);
      return res.status(200).json({ status: "activo" });
    } catch (error) {
      if (error.message.includes("no encontrado")) return res.status(404).json({ error: error.message });
      return res.status(400).json({ error: error.message });
    }
  }

  desactivar = async (req, res, next) => {
    try {
      await this.usuarioService.desactivarUsuario(req.params.id);
      return res.status(200).json({ status: "inactivo" });
    } catch (error) {
      if (error.message.includes("no encontrado")) return res.status(404).json({ error: error.message });
      return res.status(400).json({ error: error.message });
    }
  }

  marcarNotificacionLeida = async (req, res, next) => {
    try {
      await this.usuarioService.marcarNotificacionComoLeida(req.params.id, req.params.notificacionId);
      return res.status(204).send();
    } catch (error) {
      if (error.message.includes("no encontrado") || error.message.includes("No encontrada")) return res.status(404).json({ error: error.message });
      return res.status(400).json({ error: error.message });
    }
  }
}
