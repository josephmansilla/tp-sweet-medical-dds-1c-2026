import { Notificacion } from "../domain/notificaciones/notificacion.js"
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnprocessableEntityError
} from "../errors/error.js"
import { NotificacionRepository } from "../repositories/notificacionRepository.js";

export class NotificacionService {
  constructor({
                notificacionRepository = new NotificacionRepository()
              } = {}) {
    this.notificacionRepository = notificacionRepository;
  }

  // Numero y limite, si no están 1 o 10 respectivamente y si se pasa undefined {}
  obtenerTodos({ numeroPagina = 1, limitePorPagina = 10, filtros = {} } = {}) {
    this.validarPaginacion(numeroPagina, limitePorPagina)
    this.validarFiltros(filtros)

    const { notificaciones, totalNotificaciones } = this.notificacionRepository.obtenerPaginados(
        numeroPagina,
        limitePorPagina,
        filtros
    )

    const totalPaginas = totalNotificaciones === 0 ? 0 : Math.ceil(totalNotificaciones / limitePorPagina)

    return {
      notificaciones,
      numeroPagina,
      limitePorPagina,
      totalPaginas,
      totalNotificaciones
    }
  }

  obtenerPorId(id) {
    this.validarEnteroPositivo(id, "Id")

    const producto = this.productoRepository.obtenerPorId(id)

    if (!producto) {
      throw new NotFoundError("Producto no encontrado")
    }

    return producto
  }

  crear(datosNotificacion) {
    this.validarDatosProducto(datosNotificacion)

    const notificacion = new Notificacion(
        datosNotificacion
    )

    return this.notificacionRepository.guardar(notificacion)
  }

  crearVarios(listaProductos) {
    if (!Array.isArray(listaProductos) || listaProductos.length === 0) {
      throw new BadRequestError("Debe enviar una lista de productos no vacía")
    }

    const productos = listaProductos.map((datos) => {
      this.validarDatosProducto(datos)
      this.validarNombreDisponible(datos.nombre)
      return new Producto(datos.nombre, datos.precio, datos.cantidad, datos.categoria)
    })

    return this.productoRepository.guardarTodos(productos)
  }

  actualizar(id, datosProducto) {
    this.validarEnteroPositivo(id, "Id")

    this.validarDatosProducto(datosProducto)

    const productoExistente = this.obtenerPorId(id)
    this.validarNombreDisponible(datosProducto.nombre, id)

    const productoActualizado = new Producto(
        datosProducto.nombre,
        datosProducto.precio,
        datosProducto.cantidad,
        datosProducto.categoria
    )

    productoActualizado.id = productoExistente.id
    return this.notificacionRepository.guardar(productoActualizado)
  }

  eliminar(id) {
    this.validarEnteroPositivo(id, "Id")
    const producto = this.obtenerPorId(id)

    producto.eliminado = true

    return this.notificacionRepository.guardar(producto)
  }

  validarDatosProducto(datosProducto) {
    if (!datosProducto || typeof datosProducto !== "object" || Array.isArray(datosProducto)) {
      throw new BadRequestError("Los datos del producto son inválidos")
    }

    const { nombre, precio, cantidad, categoria } = datosProducto

    if (typeof nombre !== "string" || nombre.trim().length < 3) {
      throw new UnprocessableEntityError("El nombre del producto debe tener al menos 3 caracteres")
    }

    if (!Number.isFinite(precio) || precio <= 0) {
      throw new UnprocessableEntityError("El precio debe ser mayor a 0")
    }

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new UnprocessableEntityError("La cantidad debe ser un entero mayor a 0")
    }

    if (typeof categoria !== "string" || categoria.trim().length < 3) {
      throw new UnprocessableEntityError("La categoría debe tener al menos 3 caracteres")
    }
  }

  validarNombreDisponible(nombre, idActual = null) {
    const productoExistente = this.productoRepository.obtenerPorNombre(nombre)
    const existeProductoConMismoNombre = productoExistente && productoExistente.id !== idActual

    if (existeProductoConMismoNombre) {
      throw new ConflictError("Ya existe un producto con el mismo nombre")
    }
  }

  validarFiltros({ receptor, leida } = {}) {
    if (receptor !== undefined && typeof receptor !== "number") {
      throw new BadRequestError("receptor debe ser de tipo number")
    }
    if (leida !== undefined && typeof leida !== "boolean") {
      throw new BadRequestError("leida debe ser de tipo boolean")
    }
  }

  validarPaginacion(numeroPagina, limitePorPagina) {
    this.validarEnteroPositivo(numeroPagina, "Numero de página")
    this.validarEnteroPositivo(limitePorPagina, "Límite por página")
  }

  validarEnteroPositivo(numero, parametro) {
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new BadRequestError(`${parametro} debe ser un entero positivo`)
    }
  }
}