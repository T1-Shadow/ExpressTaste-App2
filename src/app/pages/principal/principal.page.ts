import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-principal',
  templateUrl: './principal.page.html',
  styleUrls: ['./principal.page.scss'],
})
export class PrincipalPage implements OnInit {

  qrData: string = '';
  parsedQRData: { [key: string]: string } = {};
  categorias: any[] = [];
  mesaSeleccionada: string = '';
  restauranteSeleccionado: string = '';

  idProducto: string = '';
  total = 0;
  cantidad = 0;
  desa = true;
  producto: any = {};

  constructor(private router: Router, private route: ActivatedRoute, private api: ApiService) { }

  ngOnInit() {

  const numeroMesaGuardada = localStorage.getItem('numero_mesa');
  const restauranteGuardado = localStorage.getItem('id_restaurante');

  if (numeroMesaGuardada && restauranteGuardado) {
    // Ya hay una mesa seleccionada, usamos esos datos
    console.log('Mesa previamente seleccionada:', numeroMesaGuardada);
    this.mesaSeleccionada = numeroMesaGuardada;
    this.restauranteSeleccionado = restauranteGuardado;
    this.traerCategorias();
    return;
  }

  this.route.queryParams.subscribe(params => {
    if (params['data']) {
      this.qrData = params['data'];
      console.log('QR dato recibido:', this.qrData);

      this.parsedQRData = this.parseQRData(this.qrData);
      this.guardarDatosQR(this.parsedQRData["restaurante"], this.parsedQRData["mesa"]);

      // asignar variables para mostrar el card
      this.mesaSeleccionada = this.parsedQRData["mesa"];
      this.restauranteSeleccionado = this.parsedQRData["restaurante"];

      this.traerCategorias();
    } else {
      this.traerCategorias();
    }
  });
  }

  parseQRData(data: string) {
    try {
      return JSON.parse(data);
    } catch (error) {
      console.error('Error al parsear data:', error);
      return {};
    }
  }

  cerrarSesion() {
  localStorage.removeItem('id_restaurante');
  localStorage.removeItem('id_mesa');
  localStorage.removeItem('numero_mesa');
  localStorage.removeItem('carrito');
  let extras: NavigationExtras = {
    replaceUrl: true
  };
  this.router.navigate(['inicio'], extras);
}

  guardarDatosQR(restaurante: string, mesa: string ) {
    localStorage.setItem('id_restaurante', restaurante);
    localStorage.setItem('id_mesa', mesa);
  }

  traerCategorias() {
    let id_restaurante = localStorage.getItem('id_restaurante');
    console.log(id_restaurante)
    this.api.categorias().subscribe(
      async (response: any[]) => {
        console.log('Respuesta de la API:', response);
        if (response && response.length > 0) {
          this.categorias = response.filter((categoria: any) => {
            console.log('Filtrando categoría:', categoria);
            return categoria.restaurante.toString() === id_restaurante;
          });
          console.log('Categorías filtradas:', this.categorias);
        } else {
          console.log('No se encontraron categorías en la respuesta');
        }
      },
      (error) => {
        console.error('Error al obtener categorías:', error);
      }
    );
  }

  navegarCategoria(categoriaId: string, categoriaNombre: string) {
    let navigationExtras: NavigationExtras = {
      queryParams: { 
        categoriaId: categoriaId,
        categoriaNombre: categoriaNombre
      }
    };
    this.router.navigate(['producto'], navigationExtras);
  }


  navegarCarro() {
    let extras: NavigationExtras = {
      replaceUrl: true
    };
    this.router.navigate(['carro'], extras);
  }
  
}
