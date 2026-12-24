{
  inputs.blood-nix.url = "github:grisetio/blood-nix";

  outputs = {blood-nix, ...}: {
    inherit (blood-nix) devShells;
  };
}
