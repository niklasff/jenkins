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
	 stage('OWASP Dependency-Check') {
            steps {
                dependencyCheck(
                    odcInstallation: 'OWASP-DC',
                    additionalArguments: '--nvdDatafeed https://nvd.nist.gov/feeds/json/cve/2.0/nvdcve-2.0-{0}.json.gz --scan package.json --scan package-lock.json --format XML --out .',
                    stopBuild: true
                )
                dependencyCheckPublisher pattern: 'dependency-check-report.xml'
                archiveArtifacts artifacts: 'dependency-check-report.xml'
            }
            post {
                cleanup {
                    sh 'rm -f dependency-check-report.xml'
                }
            }
        }
        stage('Build') {
            steps {
                sh 'docker build --pull --rm -f "Dockerfile" -t blog:latest "."'
            }
        }
	stage('Unit Tests') {
            steps {
                sh 'docker run --rm blog:latest node --test --test-reporter=tap test/home.test.js test/admin.test.js > unit-tests.tap'
            }
            post {
                always {
                    archiveArtifacts artifacts: 'unit-tests.tap'
                }
            }
        }
        stage('Run') {
            steps {
                sh 'docker stop blog || true'
                sh 'docker rm blog || true'
                sh 'docker run -d -p 3000:3000 --name blog blog'
            }
        }
	stage('Nikto') {
            steps {
                sh '''
                    docker run --rm --network container:blog \
                        ghcr.io/sullo/nikto:2.6.1 \
                        -h http://127.0.0.1:3000 -Tuning 2 \
                        > nikto-report.txt
                '''
            }
            post {
                always {
                    archiveArtifacts artifacts: 'nikto-report.txt'
                }
            }
        }
    }
}
