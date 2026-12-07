pipeline {
    agent any
    stages {
        stage('Checkout') {
            steps {
                sh 'git pull origin main'
            }
        }
	stage('Trivy') {
            steps {
                sh '''
                    docker run --rm -v "$PWD:/src:ro" aquasec/trivy:0.74.0 fs --scanners vuln,misconfig --skip-dirs /src/.git --skip-files /src/trivy-report.txt --format table --exit-code 0 /src > trivy-report.txt
                '''
                archiveArtifacts artifacts: 'trivy-report.txt'
            }
            post {
                cleanup {
                    sh 'rm -f trivy-report.txt'
                }
            }
        }
        stage('Build') {
            steps {
                sh 'docker build --pull --rm -f "Dockerfile" -t blog:latest "."'
            }
        }
        stage('Run') {
            steps {
                sh 'docker stop blog || true'
                sh 'docker rm blog || true'
                sh 'docker run -d -p 3000:3000 --name blog blog'
            }
        }
    }
}
