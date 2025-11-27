import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private registroUrl: string = 'https://expresstaste-6c5e2be76539.herokuapp.com/api/v1/registro-cliente';
  private inicioUrl: string = 'https://expresstaste-6c5e2be76539.herokuapp.com/api/v1/inicio-cliente';
  private categoriasUrl: string = 'https://expresstaste-6c5e2be76539.herokuapp.com/api/v1/categorias/';
  private productoUrl: string = 'https://expresstaste-6c5e2be76539.herokuapp.com/api/v1/productos/';
  private transaccionUrl = 'https://expresstaste-6c5e2be76539.herokuapp.com/api/v1/transbank'; //proxy
  private restauranteUrl: string = 'https://expresstaste-6c5e2be76539.herokuapp.com/api/v1/restaurantes/';
  private apiNueva: string = 'https://www.sycardigital.cl/pedidodemateriales/api-tbk.php';

  private mesasUrl: string = 'https://expresstaste-6c5e2be76539.herokuapp.com/api/v1/mesas/';
  private validarPagoUrl: string = 'https://expresstaste-6c5e2be76539.herokuapp.com/api/v1/commit-transbank';

  constructor(private http: HttpClient, private toastCtrl: ToastController) { }

  registrarse(nombre: string, ap_paterno: string, ap_materno: string, email: string, contrasena: string) {
    return this.http.post<any>(this.registroUrl, {
        "nombre": nombre,
        "ap_paterno": ap_paterno,
        "ap_materno": ap_materno,
        "email": email,
        "contrasena": contrasena
    }).pipe();
  }

  inicioSesion(email: string, contrasena: string): Observable<any> {
    return this.http.post<any>(this.inicioUrl, {
        "email": email,
        "contrasena": contrasena
    }).pipe();
  }

  categorias(): Observable<any> {
    return this.http.get<any>(this.categoriasUrl).pipe();
  }
  mesas(): Observable<any> {
    return this.http.get<any>(this.mesasUrl).pipe();
  }

  restaurante(): Observable<any> {
    return this.http.get<any>(this.restauranteUrl).pipe();
  }


  productos(): Observable<any> {
    return this.http.get<any>(this.productoUrl).pipe();
  }

  detalleProducto(idProducto: string): Observable<any> {
    return this.http.get<any>(`https://expresstaste-6c5e2be76539.herokuapp.com/api/v1/productos/${idProducto}/`).pipe();
  }

  compra(monto: number){
    return this.http.get<any>(this.apiNueva).pipe();
  }


  transaccion(monto: number){
    return this.http.get<any>(this.transaccionUrl + `?monto=${monto}`).pipe();
  }

  validarTransaccion(token: string) {
  return this.http.get<any>(this.validarPagoUrl +`?token=${token}`).pipe();
}

crearPedido(pedido: any) {
  return this.http.post('https://expresstaste-6c5e2be76539.herokuapp.com/api/v1/pedidos/', pedido);
}
  
}