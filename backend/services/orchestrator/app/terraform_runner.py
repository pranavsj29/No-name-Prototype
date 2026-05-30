from pathlib import Path
import subprocess

from app.config import get_settings


class TerraformRunner:
    def __init__(self) -> None:
        self.settings = get_settings()

    def workspace_dir(self, client_id: str, job_id: str, cluster_type: str) -> Path:
        return Path(self.settings.terraform_root) / "live" / client_id / job_id / cluster_type

    def apply(self, *, client_id: str, job_id: str, cluster_type: str, variables: dict[str, str]) -> dict[str, str]:
        workspace = self.workspace_dir(client_id, job_id, cluster_type)
        module_name = "training-cluster" if cluster_type == "training" else "inferencing-cluster"
        module_source = Path(self.settings.terraform_root) / "modules" / module_name

        if not self.settings.terraform_enabled:
            return {
                "workspace": str(workspace),
                "cluster_endpoint": f"stub://{cluster_type}/{client_id}/{job_id}",
                "mode": "stub",
            }

        workspace.mkdir(parents=True, exist_ok=True)
        self._write_workspace_files(workspace, module_source, variables)

        subprocess.run(
            [self.settings.terraform_bin, "init"],
            cwd=workspace,
            check=True,
            capture_output=True,
            text=True,
        )
        var_args: list[str] = []
        for key, value in variables.items():
            var_args.extend(["-var", f"{key}={value}"])

        subprocess.run(
            [self.settings.terraform_bin, "apply", "-auto-approve", *var_args],
            cwd=workspace,
            check=True,
            capture_output=True,
            text=True,
        )

        output = subprocess.run(
            [self.settings.terraform_bin, "output", "-json"],
            cwd=workspace,
            check=True,
            capture_output=True,
            text=True,
        )
        return {
            "workspace": str(workspace),
            "cluster_endpoint": f"terraform://{cluster_type}/{client_id}/{job_id}",
            "raw_output": output.stdout,
            "mode": "terraform",
        }

    def destroy(self, *, client_id: str, job_id: str, cluster_type: str) -> None:
        if not self.settings.terraform_enabled:
            return

        workspace = self.workspace_dir(client_id, job_id, cluster_type)
        if not workspace.exists():
            return

        subprocess.run(
            [self.settings.terraform_bin, "destroy", "-auto-approve"],
            cwd=workspace,
            check=True,
            capture_output=True,
            text=True,
        )

    def _write_workspace_files(self, workspace: Path, module_source: Path, variables: dict[str, str]) -> None:
        var_lines = "\n".join(f'  {key} = "{value}"' for key, value in variables.items())
        workspace.joinpath("main.tf").write_text(
            f"""
terraform {{
  required_version = ">= 1.5.0"
}}

module "cluster" {{
  source = "{module_source.as_posix()}"

{var_lines}
}}
""".strip()
            + "\n",
            encoding="utf-8",
        )
