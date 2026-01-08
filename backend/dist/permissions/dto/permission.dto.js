"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcessPermissionRequestDto = exports.CreatePermissionRequestDto = void 0;
const class_validator_1 = require("class-validator");
const permission_request_entity_1 = require("../../entities/permission-request.entity");
class CreatePermissionRequestDto {
    requestType;
    reason;
    documentId;
}
exports.CreatePermissionRequestDto = CreatePermissionRequestDto;
__decorate([
    (0, class_validator_1.IsEnum)(permission_request_entity_1.RequestType),
    __metadata("design:type", String)
], CreatePermissionRequestDto.prototype, "requestType", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePermissionRequestDto.prototype, "reason", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePermissionRequestDto.prototype, "documentId", void 0);
class ProcessPermissionRequestDto {
    adminNote;
}
exports.ProcessPermissionRequestDto = ProcessPermissionRequestDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ProcessPermissionRequestDto.prototype, "adminNote", void 0);
//# sourceMappingURL=permission.dto.js.map