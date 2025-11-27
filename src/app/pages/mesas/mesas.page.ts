import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-mesas',
  templateUrl: './mesas.page.html',
  styleUrls: ['./mesas.page.scss'],
})
export class MesasPage implements OnInit {

  mesas: any[] = [];

  constructor(private apiService: ApiService, private router: Router) { }

  ngOnInit() {
    this.validarRestaurante();
    }
      irACategorias(mesaId: number) {
    this.router.navigate(['/categoria', mesaId]);
  }
  validarRestaurante() {
  // Obtener el id del restaurante desde localStorage
  const idRestaurante = Number(localStorage.getItem('id_restaurante'));

  // Llamada a la API para traer las mesas
  this.apiService.mesas().subscribe(
    (response: any[]) => {
      console.log('Respuesta de la API:', response);

      if (response && response.length > 0) {
        // Filtrar solo las mesas que correspondan al restaurante
        this.mesas = response.filter((mesa: any) => {
          return mesa.restaurante === idRestaurante; // ajustar según la estructura de tu API
        });

        console.log('Mesas filtradas:', this.mesas);

      } else {
        console.log('No se encontraron mesas en la respuesta');
        this.mesas = [];
      }
    },
    (error) => {
      console.error('Error al obtener mesas:', error);
    }
  );
}
navegarInvitado(idRestaurante: number, idMesa: number) {
  // Guardamos los datos de la mesa seleccionada
  localStorage.setItem('mesa_seleccionada', idMesa.toString());
  localStorage.setItem('restaurante_seleccionado', idRestaurante.toString());

  // Opcional: si también quieres guardar el número o nombre de la mesa
  const mesaSeleccionada = this.mesas.find(m => m.id === idMesa);
  if (mesaSeleccionada) {
    localStorage.setItem('numero_mesa', mesaSeleccionada.numero.toString());
  }

  console.log('Mesa seleccionada:', mesaSeleccionada);

  // Redirigir a la pantalla principal con los datos
  const data = JSON.stringify({
    restaurante: idRestaurante,
    mesa: idMesa
  });
  this.router.navigate(['principal'], { queryParams: { data } });
}
}




