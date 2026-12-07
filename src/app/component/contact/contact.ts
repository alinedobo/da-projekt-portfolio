import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
    FormBuilder,
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { CrudService } from '../../services/crud';
import { TranslatePipe, TranslateDirective } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { JsonPipe } from '@angular/common';

@Component({
    selector: 'app-contact',
    imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
    templateUrl: './contact.html',
    styleUrl: './contact.scss',
})
export class Contact {
    fb = inject(FormBuilder);
    isChecked = false;
    isDisabled = true;
    classList = signal('overpass-16 white display-none');
    classListError = signal('overpass-16 white display-none');

    private http = inject(HttpClient);

    contactform = this.fb.group({
        name: ['', [Validators.required, Validators.minLength(4)]],
        email: ['', [Validators.required, Validators.email]],
        message: ['', [Validators.required, Validators.minLength(5)]],
        privacyCheckbox: ['', [Validators.required]],
    });

    ngOnInit() {
        this.classList.set('display-none');
    }

    async formSubmit() {
        const success = await this.sentToServer();
        if (success) {
            this.formReset();
            this.formUntouch();
            this.classList.set('overpass-16 white');
            this.classListError.set('display-none');
        }
        else {
            this.classListError.set('overpass-16 red');
            this.classList.set('display-none');
        }
    }

    formReset() {
        this.contactform.reset();
    }

    formUntouch() {
        this.contactform.markAsPristine();
    }

    toggleCheckbox() {
        this.isChecked = !this.isChecked;
    }

    async sentToServer() : Promise<boolean>{
        const url = 'https://frontend.alinedobo.com/contact_form_mail.php';

        const name = this.contactform.value.name!;
        const email = this.contactform.value.email!;
        const message = this.contactform.value.message!;

        try {
            const response = await fetch(url, {
                body: JSON.stringify({
                    "name": name,
                    "email": email,
                    "message": message
                }),
                headers: {"Content-Type": "application/json; charset=utf-8"},
                method: 'POST'
            });

            if (!response.ok){
                throw new Error(`Response status: ${response.status}`);
            }

            const result = await response.json();

            console.log(result);

            return true;

        } catch (error) {
            if (error instanceof Error) {
                console.error(error.message);
            } else {
                console.error(error);
            }

            return false;
        }
    }
}
