import { inject, Service } from "@angular/core";
import { environment } from "../../environments/environment";
import { HttpClient } from "@angular/common/http";

@Service()
export class LoginService {
    private urlBase = environment.apiUrl + '/auth/login';
    private httpClient = inject(HttpClient)
}