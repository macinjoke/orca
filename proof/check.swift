import Foundation
import Security
// Same Security calls as isSignedBySameTeam, looked up by pid instead of audit token.
let attrs = [kSecGuestAttributePid as String: Int(CommandLine.arguments[1])!] as CFDictionary
var code: SecCode?
print("copyGuest", SecCodeCopyGuestWithAttributes(nil, attrs, [], &code))
print("checkValidity", SecCodeCheckValidity(code!, [], nil))
var st: SecStaticCode?
print("copyStatic", SecCodeCopyStaticCode(code!, [], &st))
var info: CFDictionary?
print("info", SecCodeCopySigningInformation(st!, SecCSFlags(rawValue: kSecCSSigningInformation), &info))
let d = info as! [String: Any]
print("identifier", d[kSecCodeInfoIdentifier as String] ?? "nil", "team", d[kSecCodeInfoTeamIdentifier as String] ?? "nil")
