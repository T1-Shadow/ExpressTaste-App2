import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.page.html',
  styleUrls: ['./producto.page.scss'],
})
export class ProductoPage implements OnInit {

  categoriaId: string = '';
  id_restaurante: string = '';
  productos: any[] = [];
  categoriaNombre: string = '';
  idProducto: string = '';
  producto: any = {};

  constructor(private toastController: ToastController, private route: ActivatedRoute, private api: ApiService, private router: Router) { }

  ngOnInit() {
    this.id_restaurante = localStorage.getItem('id_restaurante') || '';
    console.log('Restaurante ID from localStorage:', this.id_restaurante);

    this.route.queryParams.subscribe(params => {
      if (params['categoriaId']) {
        this.categoriaId = params['categoriaId'];
        console.log('Categoria ID from queryParams:', this.categoriaId);
        this.traerProductosPorCategoria(this.categoriaId);
      }
      if (params['categoriaNombre']) {
        this.categoriaNombre = params['categoriaNombre'];
        console.log('Nombre de la categoría:', this.categoriaNombre);
      }
    });
  }

  async mostrarToast(mensaje: string) {
    const toast = await this.toastController.create({
      message: mensaje,
      duration: 1500,
      position: 'top',
      color: 'success',
      cssClass: 'toast-centrado'
    });
    await toast.present();
  }

  traerProductosPorCategoria(categoriaId: string) {
    this.api.productos().subscribe(
      (response: any[]) => {
        if (response && response.length > 0) {
          this.productos = response
            .filter((producto: any) => producto.categoria.toString() === categoriaId)
            .map((producto: any) => ({
              ...producto,
              cantidad: 0,
              total: 0,
              desa: true
            }));
        } else {
          console.log('No se encontraron productos para esta categoría');
        }
      },
      (error) => {
        console.error('Error al obtener productos por categoría:', error);
      }
    );
  }

  detalleProducto(idProducto: string) {
    console.log('producto');
    let navigationExtras: NavigationExtras = {
      queryParams: { idProducto: idProducto }
    };
    this.router.navigate(['detalle-producto'], navigationExtras);
  }


  navegarMenu() {
    let extras: NavigationExtras = {
      replaceUrl: true
    };
    this.router.navigate(['/principal'], extras);
  }


  navegarCarro() {
    let extras: NavigationExtras = {
      replaceUrl: true
    };
    this.router.navigate(['/carro'], extras);
  }

  cerrarSesion() {
    localStorage.removeItem('id_restaurante');
    localStorage.removeItem('id_mesa');
    let extras: NavigationExtras = {
      replaceUrl: true
    };
    this.router.navigate(['inicio'], extras);
  }

  traerDetalleProducto(idProducto: string) {
    this.api.detalleProducto(idProducto).subscribe(
      async (response: any) => {
        console.log('producto' + idProducto);
        if (response) {
          this.producto = response;
        } else {
          console.log('No se encontro detalle de productos');
        }
      },
      (error) => {
        console.error('Error al obtener detalle', error);
      }
    );
  }

  sumarTotal(producto: any) {
    producto.total += producto.precio;
    producto.cantidad++;
    producto.desa = producto.cantidad === 0;
  }

  restarTotal(producto: any) {
    if(producto.cantidad > 0) {
      producto.total -= producto.precio;
      producto.cantidad--;
    }
    producto.desa = producto.cantidad === 0;
  }


  agregarCarro(producto: any) {
    let carrito = JSON.parse(localStorage.getItem('carrito') || '[]');
    const existente = carrito.find((p: any) => p.idProducto === producto.id);
    if (existente) {
      existente.cantidad += producto.cantidad;
    } else {
      carrito.push({
        idProducto: producto.id,
        cantidad: producto.cantidad,
        nombre: producto.nombre,
        imagen: producto.imagen,
        precio: producto.precio
      });
    }
    localStorage.setItem('carrito', JSON.stringify(carrito));
    console.log('Carrito actualizado:', carrito);
  
    this.mostrarToast(`${producto.nombre} agregado al carrito 🛒`);

    producto.cantidad = 0;
    producto.total = 0;
  }

  agregarTodosAlCarro() {
    let carrito = JSON.parse(localStorage.getItem('carrito') || '[]');
    let productosAgregados: string[] = [];

    this.productos.forEach(producto => {
      if (producto.cantidad > 0) {
        const existente = carrito.find((p: any) => p.idProducto === producto.id);
        if (existente) {
          existente.cantidad += producto.cantidad;
        } else {
          carrito.push({
            idProducto: producto.id,
            cantidad: producto.cantidad,
            nombre: producto.nombre,
            imagen: producto.imagen,
            precio: producto.precio
          });
        }

        productosAgregados.push(`${producto.cantidad} × ${producto.nombre}`);

        producto.cantidad = 0;
        producto.total = 0;
      }
    });

    if (productosAgregados.length > 0) {
      localStorage.setItem('carrito', JSON.stringify(carrito));
      this.mostrarToast(`Agregaste: ${productosAgregados.join(', ')} 🛒`);
      console.log('Carrito actualizado:', carrito);
    } else {
      this.mostrarToast('No seleccionaste ningún producto.');
    }
  }

tieneProductosSeleccionados(): boolean {
  return this.productos && this.productos.some(p => p.cantidad > 0);
}

}
